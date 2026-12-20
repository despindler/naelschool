const page = globalThis.document?.querySelector('#profile-data');
const {subject, account} = page ? JSON.parse(page.textContent) : {};
const localKey = 'lernhaus.stufen.v1';
export const signedIn = Boolean(account);
export const initial = account?.data ?? {};
const names = ['Leicht','Mittel','Schwer','Profi','Meister'];

function readLocal(key) {
  try { return JSON.parse(localStorage.getItem(key)); }
  catch { return null; }
}

const guest = signedIn ? {} : readLocal(localKey) ?? {};
const preferences = signedIn ? initial : guest;
const selected = preferences.levels?.[subject];
export let level = Number.isInteger(selected) && names[selected] ? selected : 1;
let pending = Promise.resolve();
let busy = 0;
let failed = false;
let statusTimer, feedbackTimer, feedback = '';

function modeFeedback(text) {
  feedback = text;
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => {
    feedback = '';
    showLevel((account?.data ?? guest).results);
  },3500);
  showLevel((account?.data ?? guest).results);
}

export function suggestion(history, current) {
  if (!Array.isArray(history) || history.length < 5) return '';
  const score = history.filter(Boolean).length / history.length;
  if (score >= .8 && current < names.length - 1) return 'Probier mal «' + names[current+1] + '»!';
  if (score < .5 && current > 0) return 'Tipp · Übe weiter mit «' + names[current-1] + '».';
  return score >= .8 ? 'Stark, weiter so!' : 'Bleib dran!';
}

export function coinValue(base) {
  return base * (account?.data.rewardFactor ?? 2);
}

function updateCoinLabels() {
  for (const label of document.querySelectorAll('[data-coins]')) {
    label.textContent = coinValue(Number(label.dataset.coins));
  }
}

function showLevel(results) {
  const label = document.querySelector('#level-info');
  if (!label) return;
  const drawing = location.hash === '#zeichnen';
  const tip = suggestion(results?.[subject + level], level);
  const info = location.hash === '#geometry' ? 'Lineal und Zirkel' : subject === 'math' ? ['Kurze Rechnungen','Mit Zwischenschritten','Mehrere Schritte','Grosse Zahlen','Rechenketten'][level] :
    location.hash === '#woerter' ? (level+2) + ' Antworten' :
    ['2 Bilder mit Text','4 Bilder · Text auf Wunsch', '6 Bilder · Nur hören','8 Bilder · Nur hören','10 Bilder · Nur hören'][level];
  label.textContent = feedback || (drawing ? 'Zeichnen · ' + coinValue(2) + ' Münzen' :
    (tip || info) + ' · bis zu ' + coinValue(5 + level) + ' Münzen');
}

export function endless() {
  return document.querySelector('#endless')?.checked;
}

// Only voluntary continuous practice changes difficulty without a page reload.
export function progressLevel(score,total) {
  if (score < .8*total || level === names.length-1) return;
  level++;
  document.querySelectorAll('[data-level]').forEach(button =>
    button.setAttribute('aria-pressed',String(Number(button.dataset.level)===level)));
  send({action:'level',subject,level});
  modeFeedback('Gut gemacht! Jetzt spielst du auf «' + names[level] + '».');
}

export function promotion(score, total) {
  return level < names.length - 1 && score >= total * .8
    ? `<button type="button" class="secondary" data-promote>Weiter mit ${names[level+1]} · bis zu <span data-coins="${6+level}">${coinValue(6+level)}</span> Münzen</button>` : '';
}

function saveGuest(event) {
  if (event.action === 'continuous') {
    guest.continuous ??= {};
    guest.continuous[subject] = event.enabled;
  }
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
  if (event.action === 'resetFrench') for (const n of names.keys()) delete guest.results?.['fr' + n];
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
  // Capture the old level before a successful round triggers an automatic promotion.
  const payload = JSON.stringify({level,...event});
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
        body:payload
      });
      if (response.status === 401 || response.status === 403) {
        failure('Bitte melde dich erneut an. Änderungen werden nicht gespeichert.');
        return;
      }
      if (!response.ok) throw new Error();
      const {data, result, revision} = await response.json();
      if (event.action === 'read' && Number(account.revision) === Number(revision)) return;
      account.revision = revision;
      const previousFactor = coinValue(1);
      account.data = data;
      if (coinValue(1) !== previousFactor) updateCoinLabels();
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
  if (Object.keys(initial).some(key => key !== 'rewardFactor')) return;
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
  document.addEventListener('click', e => {
    if (e.target.closest('[data-promote]')) document.querySelector('[data-level="' + (level+1) + '"]')?.click();
  });
  for (const button of document.querySelectorAll('[data-level]')) {
    const choice = Number(button.dataset.level);
    button.disabled = false;
    button.setAttribute('aria-pressed', String(choice === level));
    button.onclick = async () => {
      if (choice === level) return;
      if (document.querySelector('#exercise,.quiz .translation,#drawing:not([hidden]),.choice[aria-pressed=true]') &&
          !confirm('Mit der neuen Stufe eine neue Runde beginnen?')) return;
      if (await send({action:'level',subject,level:choice})) location.reload();
      else if (!signedIn) failure('Zum Wechseln der Stufe bitte den Browserspeicher erlauben.');
    };
  }
  const toggle = document.querySelector('#endless');
  if (toggle) {
    toggle.disabled = false;
    toggle.checked = preferences.continuous?.[subject] === true;
    toggle.onchange = () => {
      send({action:'continuous',subject,enabled:toggle.checked});
      modeFeedback(toggle.checked ? 'Automatischer Aufstieg ab 80 % gleich richtig.' : 'Die Runde endet wieder mit einer Übersicht.');
    };
  }
  updateCoinLabels();
  showLevel(preferences.results);
  window.addEventListener('hashchange', () => showLevel((account?.data ?? guest).results));
  if (signedIn) {
    await offerImport();
    window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
    if (subject === 'fish') window.addEventListener('hashchange', () => send({action:'read'}));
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
