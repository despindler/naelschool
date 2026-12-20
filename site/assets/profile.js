const page = globalThis.document?.querySelector('#profile-data');
const {subject, account} = page ? JSON.parse(page.textContent) : {};
const localKey = 'lernhaus.stufen.v1';
export const signedIn = Boolean(account);
export const initial = account?.data ?? {};
const names = ['Leicht','Mittel','Schwer'];

function readLocal(key) {
  try { return JSON.parse(localStorage.getItem(key)); }
  catch { return null; }
}

const guest = signedIn ? {} : readLocal(localKey) ?? {};
const preferences = signedIn ? initial : guest;
const selected = preferences.levels?.[subject];
export const level = [0,1,2].includes(selected) ? selected : 1;
let pending = Promise.resolve();
let busy = 0;
let failed = false;
let statusTimer;

export function suggestion(history, current) {
  if (!Array.isArray(history) || history.length < 5) return '';
  const score = history.filter(Boolean).length / history.length;
  if (score >= .8 && current < 2) return 'Probier mal «' + names[current+1] + '»!';
  if (score < .5 && current > 0) return 'Tipp · Übe weiter mit «' + names[current-1] + '».';
  return score >= .8 ? 'Stark, weiter so!' : 'Bleib dran!';
}

function showLevel(results) {
  const label = document.querySelector('#level-info');
  if (!label) return;
  const drawing = ['#zeichnen','#geometry'].includes(location.hash);
  const tip = suggestion(results?.[subject + level], level);
  const info = subject === 'math' ? ['Kurze Rechnungen','Mit Zwischenschritten','Mehrere Schritte'][level] :
    location.hash === '#woerter' ? (level+2) + ' Antworten' :
    ['2 Bilder mit Text','4 Bilder · Text auf Wunsch','6 Bilder · Nur hören'][level];
  label.textContent = drawing ? 'Zeichnen · 2 Münzen' :
    (tip || info) + ' · bis zu ' + (5 + level) + ' Münzen';
}

function saveGuest(event) {
  if (event.action === 'level') {
    guest.levels ??= {};
    guest.levels[subject] = event.level;
  }
  if (event.action === 'attempt' && event.result !== 'drawing') {
    guest.results ??= {};
    const key = subject + level;
    guest.results[key] = [...(guest.results[key] ?? []), event.result === 'first'].slice(-10);
  }
  if (event.action === 'clearMath') delete guest.results?.['math' + level];
  if (event.action === 'resetFrench') for (const n of [0,1,2]) delete guest.results?.['fr' + n];
  showLevel(guest.results);
  try { localStorage.setItem(localKey, JSON.stringify(guest)); }
  catch { return false; }
  return true;
}

function failure(message) {
  failed = true;
  const box = document.querySelector('#save-error');
  box.hidden = false;
  box.textContent = message + ' ';
  const link = document.createElement('a');
  link.href = location.href;
  link.onclick = e => { e.preventDefault(); location.reload(); };
  link.textContent = 'Neu laden';
  box.append(link);
}

// Serialize writes within a tab. The server applies each event to the latest locked row.
export function send(event) {
  if (!signedIn) return Promise.resolve(saveGuest(event));
  const sync = document.querySelector('#sync');
  if (event.action !== 'read') {
    clearTimeout(statusTimer);
    sync.dataset.busy = '1';
    sync.textContent = 'Speichert …';
  }
  busy++;
  pending = pending.then(async () => {
    try {
      const response = await fetch('progress.php', {
        method:'POST', keepalive:true, headers:{'Content-Type':'application/json','X-Lernhaus-Token':account.token},
        body:JSON.stringify({level, ...event})
      });
      if (response.status === 401 || response.status === 403) {
        failure('Bitte melde dich erneut an. Änderungen werden nicht gespeichert.');
        return;
      }
      if (!response.ok) throw new Error();
      const {data, result, revision} = await response.json();
      account.revision = revision;
      account.data = data;
      showLevel(data.results);
      document.dispatchEvent(new CustomEvent('profilechange', {detail:data}));
      if (event.action === 'read') document.dispatchEvent(new CustomEvent('profilerefresh', {detail:data}));
      return result;
    } catch {
      failure(event.action === 'import' ? 'Übernahme fehlgeschlagen. Prüfe den aktuellen Spielstand.' :
        'Verbindung prüfen! Die letzten Änderungen konnten nicht sicher gespeichert werden.');
    } finally {
      if (--busy === 0 && sync.textContent) {
        delete sync.dataset.busy;
        sync.textContent = failed ? '' : 'Gespeichert';
        statusTimer = setTimeout(() => { sync.textContent = ''; }, 1600);
      }
    }
  });
  return pending;
}

async function offerImport() {
  if (Number(account.revision)) return;
  const old = {wallet:readLocal('lernhaus.angeln.v1'), math:readLocal('lernhaus.math.bergbahn.v1'),
    fr:readLocal('lernhaus.french.maison.v1')};
  if (!Object.values(old).some(Boolean)) return;
  const dialog = document.createElement('dialog');
  dialog.innerHTML = '<h2>Alter Spielstand</h2><p></p><form method="dialog">' +
    '<button class="primary" value="yes">Spielstand übernehmen</button>' +
    '<button class="link-button" value="no">Leer starten</button></form>';
  document.body.append(dialog);
  dialog.querySelector('p').textContent = 'Gehört der Spielstand in diesem Browser (' +
    (old.wallet?.coins || 0) + ' Münzen) dir, ' + account.name +
    '? Du kannst ihn einmalig vom Browser in dein leeres Konto verschieben.';
  dialog.showModal();
  await new Promise(resolve => { dialog.onclose = resolve; });
  if (dialog.returnValue === 'yes' && await send({action:'import',old})) {
    for (const key of ['lernhaus.angeln.v1','lernhaus.math.bergbahn.v1','lernhaus.french.maison.v1']) {
      try { localStorage.removeItem(key); } catch { /* Already saved to the account. */ }
    }
    // Load the confirmed state before initializing a round (including deep links).
    Object.assign(initial, account.data);
  }
}

if (page) {
  for (const button of document.querySelectorAll('[data-level]')) {
    const choice = Number(button.dataset.level);
    button.disabled = false;
    button.setAttribute('aria-pressed', String(choice === level));
    button.onclick = async () => {
      if (choice === level) return;
      if (document.querySelector('#exercise,.quiz,#drawing:not([hidden]),.choice[aria-pressed=true]') &&
          !confirm('Mit der neuen Stufe eine neue Runde beginnen?')) return;
      if (await send({action:'level',subject,level:choice})) location.reload();
      else if (!signedIn) failure('Zum Wechseln der Stufe bitte den Browserspeicher erlauben.');
    };
  }
  showLevel(preferences.results);
  window.addEventListener('hashchange', () => showLevel((account?.data ?? guest).results));
  if (signedIn) {
    await offerImport();
    window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) send({action:'read'});
    });
    document.querySelector('#account').onsubmit = async e => {
      e.preventDefault();
      await pending;
      e.target.submit();
    };
    document.addEventListener('click', async e => {
      const link = e.target.closest('a[href]');
      if (!busy || !link || link.pathname === location.pathname || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
      e.preventDefault();
      await pending;
      if (!failed) location.href = link.href;
    });
  }
}
