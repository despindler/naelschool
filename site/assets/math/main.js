import { level, signedIn, initial, send } from '../profile.js';
import { $, icon, announce } from '../common.js';
import { stations, train, size, round, normalise, pairFits } from './tasks.js';
import { geometryRound, pattern } from './geometry.js';
import { reward } from '../wallet.js';

const names = Object.fromEntries(stations.map(([id, name]) => [id, name]));
names.mix = 'Mix-Runde';
const key = 'lernhaus.math.bergbahn.v1' + (level === 1 ? '' : '.' + level);
const activity = $('#activity');
const stationIds = [...train, 'geometry', 'mix'];
const record = {};
let id, tasks, index, missed, retry, question;

function save(action = 'score') {
  if (signedIn || action === 'clearMath') send({action, station:id, best:record[id]?.best});
  if (signedIn) return;
  try {
    localStorage.setItem(key, JSON.stringify(record));
  } catch {
    $('#save-info').textContent = 'Speichern ist hier nicht möglich. Dein Fortschritt bleibt bis zum Neuladen erhalten.';
  }
}

function load(data = initial.math) {
  if (!signedIn) try { data = JSON.parse(localStorage.getItem(key)); } catch { /* Use memory only. */ }
  for (const station of stationIds) {
    const {best, seed} = data?.[signedIn ? station + level : station] ?? {};
    record[station] = {
      best: Number.isInteger(best) && best >= 0 && best <= size(station) ? best : 0,
      seed: Number.isSafeInteger(seed) && seed >= 0 ? seed % 960 : 0
    };
  }
}

function marks(count, total, paper = false) {
  return `<span class="marks" aria-label="${count} von ${total} ${paper ? 'Häkchen' : 'Sternen'}">` +
    Array.from({length:total}, (_, i) => `<span class="${i < count ? 'earned' : 'empty'}">${icon(paper ? 'check' : 'star')}</span>`).join('') + '</span>';
}

function badge(station) {
  return `<svg class="badge ${station}" aria-hidden="true"><use href="assets/math/icons.svg#${station}"/></svg>`;
}

function map() {
  $('#stations').innerHTML = stations.map(([station, name, label]) =>
    `<a class="station" href="#${station}">
      <span class="station-top">${badge(station)}${icon('arrow')}</span>
      <strong>${name}</strong><span class="caption">${label}</span>
      ${marks(record[station].best, size(station), station === 'geometry')}
    </a>`).join('');
  const scores = [...train, 'mix'].reduce((n, s) => n + record[s].best, 0);
  $('#best').innerHTML = `${icon('star')} ${scores} ${scores === 1 ? 'Stern' : 'Sterne'}`;
}

function position(step) {
  return 12 + 76*step/tasks.length;
}

function moveCab(step) {
  $('.route .cab').style.left = position(step) + '%';
  $('#stops').querySelectorAll('i').forEach((el, i) => el.classList.toggle('reached', i <= step));
}

function start(repeat = null) {
  const paper = id === 'geometry';
  index = 0;
  missed = [];
  retry = !!repeat;
  tasks = repeat ?? (paper ? geometryRound(level) : round(id, record[id].seed, level));
  if (paper && record.geometry.best < tasks.length) index = record.geometry.best;
  if (!retry && !paper) {
    record[id].seed = (record[id].seed + 1) % 960;
    save('start');
  }
  $('#heading').textContent = names[id];
  document.title = names[id] + ' · Mathe-Bergbahn';
  $('#stops').innerHTML = Array.from({length:tasks.length+1}, (_, i) =>
    `<i style="left:${position(i)}%"></i>`).join('');
  moveCab(index);
  nextTask();
}

function page() {
  id = location.hash.slice(1);
  const home = !stationIds.includes(id);
  $('#valley').hidden = !home;
  $('#ride').hidden = home;
  if (home) {
    document.title = 'Mathe-Bergbahn · Lernhaus';
    map();
    $('#welcome').focus({preventScroll:true});
  } else start();
  window.scrollTo(0,0);
}

function numberBox(label, name) {
  return `<label class="entry"><span>${label}</span>
    <input id="${name}" name="${name}" inputmode="decimal" autocomplete="off" maxlength="16" spellcheck="false" required>
    </label>`;
}

function formula(task) {
  if (task.column) {
    const [a, op, b] = task.column;
    return `<div class="column" aria-label="${task.text}"><div>${Number(a).toFixed(3)}</div><div>${op} ${Number(b).toFixed(3)}</div></div>`;
  }
  return `<div class="formula">${task.text}</div>`;
}

function controls(task) {
  if (task.type === 'point') {
    return `<div class="digits">${[...task.digits].map((digit,i) => (i ?
      `<button type="button" class="gap" data-pick="${i}" aria-label="Punkt nach Ziffer ${i}" aria-pressed="false"></button>` : '') + digit).join('')}</div>`;
  }
  if (task.type === 'estimate') {
    return `<div class="estimates">${task.choices.map(choice =>
      `<button type="button" data-pick="${choice}" aria-pressed="false">${choice}</button>`).join('')}</div>`;
  }
  if (task.type === 'group') {
    return `<div class="terms">${task.terms.map((term,i) =>
      `<button type="button" data-term="${i}" aria-pressed="false">${term}</button>`).join(task.op)}</div>`;
  }
  return (task.part ? numberBox(task.part.label + ' =', 'partial') : '') + numberBox('Resultat', 'result');
}

function paperTask(task) {
  return `<div class="paper">
    <p class="kicker">${task.tools}</p>
    <h2 tabindex="-1" id="prompt">${task.title}</h2>
    <p>${task.prompt}</p>
    <div id="pattern">${pattern(task,false)}</div>
    <p class="caption">Zeichne auf Papier. Die Masse gelten beim Drucken mit 100 %.</p>
    <div class="actions"><button id="print" class="secondary">${icon('print')}Drucken</button>
    <button id="compare" class="primary">Kontrolle anzeigen${icon('eye')}</button></div>
    ${index > 0 ? '<button class="link-button" id="restart-paper">Zur ersten Zeichnung</button>' : ''}
  </div>`;
}

function nextTask() {
  question = {failed:false, solved:false, pair:[], selection:null};
  const task = tasks[index];
  $('#counter').textContent = (index+1) + ' von ' + tasks.length;
  activity.innerHTML = task.type === 'paper' ? paperTask(task) :
    `<form id="exercise">
      <p class="kicker">${retry ? 'Noch einmal' : id === 'mix' ? names[task.station] : 'Aufgabe ' + (index+1)}</p>
      <h2 tabindex="-1" id="prompt">${task.prompt}</h2>
      <div class="notebook">
        ${task.type === 'group' ? '' : formula(task)}
        <div id="answers">${controls(task)}</div>
      </div>
      <p id="hint" class="notice" hidden>${task.hint}</p>
      <div id="feedback" role="status"></div>
      <div class="actions">
        <button id="tip" type="button" class="secondary" aria-expanded="false" aria-controls="hint">${icon('spark')}Tipp</button>
        <button id="check" class="primary" type="submit" ${['estimate','point','group'].includes(task.type) ? 'disabled' : ''}>${icon('check')}Überprüfen</button>
      </div>
    </form>`;
  $('#prompt').focus({preventScroll:true});
  if (matchMedia('(pointer:fine)').matches) activity.querySelector('input')?.focus({preventScroll:true});
  if (window.scrollY > 0) window.scrollTo(0,0);
}

function choose(btn) {
  const {pick,term} = btn.dataset;
  if (term !== undefined) {
    const list = question.pair;
    const pos = list.indexOf(Number(term));
    if (pos >= 0) list.splice(pos,1);
    else {
      if (list.length === 2) list.shift();
      list.push(Number(term));
    }
    activity.querySelectorAll('[data-term]').forEach(el =>
      el.setAttribute('aria-pressed', String(list.includes(Number(el.dataset.term)))));
    $('#check').disabled = list.length !== 2;
  } else {
    question.selection = pick;
    activity.querySelectorAll('[data-pick]').forEach(el => el.setAttribute('aria-pressed', String(el === btn)));
    $('#check').disabled = false;
  }
}

function error(message) {
  question.failed = true;
  $('#feedback').innerHTML = `<div class="notice">${message}
    <button type="button" class="link-button" id="reveal">Lösung zeigen</button></div>`;
}

function combine(task) {
  if (!pairFits(task, question.pair)) return error('Das Paar ergibt noch nicht ' + task.target + '. Tippe eine andere Zahl an.');
  const rest = task.terms.filter((_,i) => !question.pair.includes(i));
  const label = question.pair.map(i => task.terms[i]).join(task.op);
  question.combined = [task.target,...rest].join(task.op);
  $('#prompt').textContent = 'Gutes Paar! Rechne jetzt fertig.';
  $('#answers').innerHTML = `<p class="pair-result">${label} = ${task.target}</p>
    <div class="formula">${question.combined}</div>` + numberBox('Resultat', 'result');
  $('#feedback').replaceChildren();
  $('#hint').textContent = 'Beginne mit ' + task.target + ' und rechne mit den übrigen Zahlen weiter.';
  $('#result').focus();
}

function check(task) {
  if (question.solved) return;
  if (task.type === 'group' && !question.combined) return combine(task);
  let answer = question.selection;
  if (task.type === 'point') {
    const pos = Number(answer);
    answer = task.digits.slice(0,pos) + '.' + task.digits.slice(pos);
  }
  for (const box of activity.querySelectorAll('input')) {
    const value = normalise(box.value);
    if (value === null) {
      $('#feedback').textContent = 'Gib eine Zahl ein, zum Beispiel 2.5 oder 2,5.';
      box.focus();
      return;
    }
    if (box.id === 'partial' && value !== task.part.answer) {
      error('Schau dir den ersten Schritt nochmals an. ' + task.hint);
      box.select();
      return;
    }
    answer = value;
  }
  if (answer === task.answer) return complete(task);
  const message = task.type === 'point' ? 'Der Punkt sitzt noch nicht richtig. ' :
    task.type === 'estimate' ? 'Eine andere Zahl liegt näher. ' :
    (Number(answer) > 0 && normalise(answer.replace('.', '')) === normalise(task.answer.replace('.', ''))) ?
      'Die Ziffern stimmen. Prüfe, wo der Dezimalpunkt sitzt. ' : 'Versuch es noch einmal. ';
  error(message + $('#hint').textContent);
  $('#result')?.select();
}

function work(task) {
  if (task.type !== 'group') return task.work;
  // When revealing early, demonstrate one possible pair.
  for (let i=0; i<task.terms.length; i++) {
    const j = task.terms.findIndex((_,j) => pairFits(task,[i,j]));
    if (j !== -1) {
      const rest = task.terms.filter((_,n) => n !== i && n !== j);
      return [task.terms[i] + task.op + task.terms[j] + ' = ' + task.target,
        (question.combined || [task.target,...rest].join(task.op)) + ' = ' + task.answer];
    }
  }
  return task.work;
}

function nextButton() {
  return `<button class="primary" id="next">${index+1 === tasks.length ? 'Zum Gipfel' : 'Nächste Aufgabe'}${icon('arrow')}</button>`;
}

function complete(task, shown = false) {
  if (question.solved) return;
  question.solved = true;
  reward('math:' + task.station + ':' + task.text, shown ? 'shown' : question.failed || retry ? 'corrected' : 'first');
  if (question.failed) missed.push(task);
  moveCab(index+1);
  const title = shown ? 'So geht es' : question.failed ? 'Jetzt stimmt’s!' : 'Genau richtig!';
  const line = task.text + (task.type === 'estimate' ? ' ≈ ' : ' = ') + task.answer;
  activity.innerHTML = `<div class="solved">
    <div class="reward">${icon(question.failed ? 'check' : 'star')}</div>
    <h2>${title}</h2>
    <div class="formula">${line}</div>
    <div class="method">${work(task).filter(s => s !== line).map(s => '<p>'+s+'</p>').join('')}</div>
    ${nextButton()}</div>`;
  $('#next').focus({preventScroll:true});
  announce(title + ' ' + line);
}

function compare(task) {
  $('#pattern').innerHTML = pattern(task,true);
  $('.paper .actions').innerHTML = `<fieldset><legend>Vergleiche und hake ab</legend>
    ${task.checks.map(c => `<label><input type="checkbox">${c}</label>`).join('')}</fieldset>
    ${nextButton()}`;
  $('#next').disabled = true;
  const checks = [...document.querySelectorAll('.paper input')];
  for (const box of checks) box.onchange = () => {
    $('#next').disabled = !checks.every(c => c.checked);
    moveCab(index + Number(!$('#next').disabled));
  };
  checks[0].focus();
}

function finish() {
  const paper = id === 'geometry';
  const score = tasks.length - missed.length;
  if (!retry) {
    record[id].best = Math.max(record[id].best, score);
    save();
  }
  const summary = paper ? 'Du hast alle Zeichnungen verglichen.' : score + ' von ' + tasks.length + ' gleich richtig!';
  activity.innerHTML = `<div class="finish summit">
    ${marks(score, tasks.length,paper)}
    <h2 id="finish" tabindex="-1">Gipfel erreicht!</h2><p>${summary}</p>
    ${missed.length ? `<button class="primary" id="retry">Knifflige Aufgaben üben ${icon('repeat')}</button>` : ''}
    <button class="${missed.length ? 'secondary' : 'primary'}" id="new">Noch eine Runde ${icon('arrow')}</button>
    <a class="link-button" href="#stationen">Alle Stationen</a></div>`;
  $('#finish').focus({preventScroll:true});
  announce(summary);
}

activity.addEventListener('submit', event => {
  event.preventDefault();
  check(tasks[index]);
});

activity.addEventListener('click', event => {
  const btn = event.target.closest('button');
  if (!btn || btn.disabled) return;
  if ('pick' in btn.dataset || 'term' in btn.dataset) return choose(btn);
  switch (btn.id) {
    case 'tip':
      $('#hint').hidden = !$('#hint').hidden;
      btn.setAttribute('aria-expanded', String(!$('#hint').hidden));
      break;
    case 'reveal': complete(tasks[index], true); break;
    case 'print': window.print(); break;
    case 'compare': compare(tasks[index]); break;
    case 'restart-paper':
      index = 0;
      moveCab(index);
      nextTask();
      break;
    case 'next':
      if (id === 'geometry') reward('math:paper:' + ([5,0,10][level] + index), 'drawing');
      index++;
      if (id === 'geometry' && index < tasks.length) {
        record.geometry.best = Math.max(record.geometry.best, index);
        save();
      }
      if (index === tasks.length) finish();
      else nextTask();
      break;
    case 'new': start(); break;
    case 'retry': start(missed); break;
  }
});

$('.help').innerHTML = icon('help');
$('.help').onclick = () => $('#help').showModal();
$('#mix').insertAdjacentHTML('afterbegin', icon('play'));
$('#back').insertAdjacentHTML('afterbegin', icon('arrow'));
$('#clear').onclick = () => {
  if (!confirm('Willst du deine Mathe-Sterne, Häkchen und Rundennummern dieser Stufe löschen?')) return;
  for (const station of stationIds) record[station] = {best:0,seed:0};
  save('clearMath');
  map();
  $('#help').close();
  announce('Mathe-Fortschritt gelöscht.');
};
load();
document.addEventListener('profilechange', e => {
  if ($('#ride').hidden) {
    load(e.detail.math ?? {});
    map();
  }
});
window.addEventListener('hashchange',page);
page();
