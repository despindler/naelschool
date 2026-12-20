import { $, lesson, esc, icon, player, play, stopAudio, progress, announce } from './ui.js';
import { furniture, renderHouse, undo, hasDrawing, checkSketch } from './house.js';
import { level, promotion, endless, progressLevel } from './profile.js';
import { remember, atLevel, record, nextSeed } from './practice.js';
import { configureRounds, recognizeSketch, closeRoundDialogs } from './rounds.js';
import { labels, places, floors, mistakes, solution, roundSize } from './rules.js';
import { renderWords } from './words.js';
import { reward, attemptId } from './wallet.js';

const panel = $('#panel');
const session = (start, custom = null) => ({
  start, custom, ticket:attemptId(), step: 0, attempt: {}, result: '', firstTry: 0, review: new Set(), hints: level === 0,
  complete: false, placement: '', recognized: ''
});
const training = session(((record.book ?? 0) * roundSize) % lesson.tasks.length);
const test = session(((record.drawing ?? 0) * roundSize + lesson.tasks.length - roundSize) % lesson.tasks.length);
let drawing, state, task;

function heading(number, label) {
  return `<h2><span class="step">${number}</span>${label}</h2>`;
}

function answerGrid() {
  return `<div class="choices${task.options.length === 2 ? ' two' : task.options.length === 6 ? ' six' : task.options.length > 6 ? ' many' : ''}">${task.options.map(name => `<button class="choice"
    aria-label="${labels[name]}" aria-pressed="${name === state.attempt.item}" data-item="${name}">
    ${furniture(name)}</button>`).join('')}</div>`;
}

function explanation(parts) {
  return parts.map(key => {
    const [fr, de] = task.parts[key];
    return `<div class="phrase"><span lang="fr">${esc(fr)}</span><span>${esc(de)}</span></div>`;
  }).join('');
}

function drawTools() {
  return `<div class="drawing-tools">
    <button class="link-button" id="undo" ${hasDrawing() ? '' : 'disabled'}>${icon('undo')}Zurück</button>
    <button class="link-button" id="print">${icon('print')}Drucken</button>
  </div>`;
}

function sketchFeedback() {
  if (!drawing || !state.placement) return '';
  let message = '';
  if (state.recognized) {
    const name = labels[state.recognized];
    message = name ? `<p role="status">KI-Vermutung · <strong>${name}</strong>. Gesucht war <strong>${labels[task.item]}</strong>.</p>`
      : '<p role="status">Die KI ist sich nicht sicher. Vergleiche selbst.</p>';
  } else if (lesson.ai.vision) {
    message = `<button class="link-button" id="recognize">${icon('spark')}Gegenstand mit KI erkennen</button>`;
  }
  return `<div class="sketch-feedback"><p>${state.placement}</p>${message}</div>`;
}

function taskPanel() {
  const {attempt, result, hints, step} = state;
  const solved = result === 'right' || result === 'compare';
  const clip = task.clip || 'task-' + task.id;
  const top = heading(1, 'Hör dir den Satz an') + player(clip, drawing || solved || level >= 2 ? '' : task.text, hints && !solved);
  const next = step === roundSize - 1 && !endless() ? 'Runde abschliessen' : 'Nächste Aufgabe';
  if (solved) {
    const title = drawing ? 'Vergleiche dein Bild' : 'Bravo, das stimmt!';
    return `${top}<div class="solution">
      <h2>${icon(drawing ? 'eye' : 'star')}${title}</h2>
      ${explanation(['floor','room','item','place'])}
      ${task.place === 'next' ? '<p>Links und rechts sind beide richtig.</p>' : ''}
      ${sketchFeedback()}
      </div><button class="primary" id="next">${next}${icon('arrow')}</button>`;
  }
  if (drawing) {
    return `${top}<div class="draw-instructions">${heading(2, 'Zeichne ins Haus')}
      <p>Zeichne mit dem Finger, mit der Maus oder auf Papier. Eine kleine Skizze reicht.</p>
      ${drawTools()}</div>
      <button class="primary" id="compare">${icon('eye')}Lösung anzeigen</button>`;
  }
  return `${top}<div class="pick">${heading(2, 'Was hörst du?')}
    <div id="feedback">${feedback()}</div>${answerGrid()}</div>
    <button class="primary" id="check" ${attempt.item && attempt.place ? '' : 'disabled'}>${icon('check')}Überprüfen</button>`;
}

function feedback() {
  if (state.result !== 'wrong') {
    const {item, place} = state.attempt;
    const guide = item ? 'Tippe auf den Platz im Haus.' : 'Tippe auf ein Bild und dann ins Haus.';
    return `<p class="guide">${item && place ? 'Du kannst den Platz noch ändern.' : guide}</p>`;
  }
  const keys = mistakes(task, state.attempt);
  const names = {floor: 'das Stockwerk', room: 'das Zimmer', item: 'den Gegenstand', place: 'den Platz'};
  const evidence = new Intl.ListFormat('de-CH').format(keys.map(key => names[key]));
  const [fr, de] = task.parts[keys[0]];
  return `<div class="hint" role="status">Achte auf <b>${evidence}</b>.
    <div lang="fr">${esc(fr)} <span lang="de">· ${esc(de)}</span></div></div>`;
}

function showTask(focus) {
  stopAudio();
  task = state.custom ? state.custom[state.step] : lesson.tasks[state.start + state.step];
  if (!drawing) task = atLevel(task, level, record.seed + state.step + 1);
  progress(state.step + 1, roundSize);
  $('#drawing').hidden = !drawing;
  $('#drawing').classList.toggle('locked', state.result === 'compare');
  const show = state.result === 'compare';
  const active = !drawing && state.result !== 'right';
  renderHouse(task, show ? solution(task) : state.attempt, active, show ? 'right' : state.result);
  panel.innerHTML = taskPanel();
  if (focus) $(focus)?.focus({preventScroll:true});
}

function markAttempt() {
  if (state.result === 'right' || !state.attempt.item || !state.attempt.place) return;
  const wrong = mistakes(task, state.attempt);
  if (!state.review.has(state.step)) remember(wrong);
  state.result = wrong.length ? 'wrong' : 'right';
  if (wrong.length) state.review.add(state.step);
  else if (!state.review.has(state.step)) state.firstTry++;
  if (!wrong.length) reward('fr:listen:' + task.text, state.review.has(state.step) ? 'corrected' : 'first', state.ticket);
  showTask(wrong.length ? '.audio-main' : '#next');
  if (!wrong.length) announce('Bravo, das stimmt!');
}

function finish() {
  stopAudio();
  const summary = drawing ? 'Fünf Zeichnungen verglichen!' : state.firstTry + ' von ' + roundSize + ' gleich richtig!';
  panel.innerHTML = `<div class="finish">${icon('star')}<h2>Runde geschafft!</h2>
    <p>${summary}</p>
    ${drawing ? '' : promotion(state.firstTry,roundSize)}
    <button class="primary" id="adaptive">Weiter mit 5 neuen Aufgaben${icon('arrow')}</button>
    <button class="link-button" id="new">${icon('book')}Nächste Schulbuchrunde</button>
    <button class="link-button" id="again">${icon('repeat')}Runde wiederholen</button>
    </div>`;
  $('#adaptive').focus({preventScroll:true});
  announce(summary);
}

function advance(action) {
  if (action === 'next' && state.step + 1 === roundSize) {
    if (!state.custom) nextSeed(drawing ? 'drawing' : 'book');
    if (endless()) {
      if (!drawing) progressLevel(state.firstTry,roundSize);
      return adaptiveRound();
    }
    state.complete = true;
    return finish();
  }
  if (action === 'next') {
    state.step++;
    state.ticket = attemptId();
    state.result = '';
    state.attempt = {};
    state.hints = level === 0;
    state.placement = '';
    state.recognized = '';
  } else {
    const offset = action === 'new' ? roundSize : 0;
    Object.assign(state, session((state.start + offset) % lesson.tasks.length, offset ? null : state.custom));
  }
  if (drawing) undo(true);
  showTask('.audio-main');
}

function select(button) {
  const {item, floor, room, place} = button.dataset;
  const attempt = state.attempt;
  if (item) {
    attempt.item = item;
    announce(labels[item] + ' gewählt. Wähle den Platz im Haus.');
  } else {
    Object.assign(attempt, {floor:Number(floor), room, place});
    announce(`${floors[floor]}, Zimmer ${places[room]}, ${places[place]}`);
  }
  state.result = '';
  // Keep the audio element and playback controls intact while the learner places an item.
  renderHouse(task, attempt, true);
  $('#feedback').innerHTML = feedback();
  $('#check').disabled = !attempt.item || !attempt.place;
  if (item) {
    panel.querySelectorAll('.choice').forEach(choice =>
      choice.setAttribute('aria-pressed', String(item === choice.dataset.item)));
  } else {
    $(`[data-floor="${floor}"][data-room="${room}"][data-place="${place}"]`).focus({preventScroll:true});
  }
}

const adaptiveRound = configureRounds(custom => {
  if (drawing) undo(true);
  const start = custom ? state.start : 0;
  Object.assign(state, session(start, custom));
  showTask('.audio-main');
});

$('#game').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  if (button.dataset.item || button.dataset.place) return select(button);
  switch (button.id) {
    case 'reveal':
      state.hints = !state.hints;
      $('.transcript').hidden = !state.hints;
      button.setAttribute('aria-expanded', String(state.hints));
      button.innerHTML = state.hints ? icon('hide') + 'Text aus' : icon('eye') + 'Text zeigen';
      break;
    case 'check': markAttempt(); break;
    case 'compare':
      const sketch = checkSketch(task);
      state.placement = sketch.message;
      if (sketch.correct) reward('fr:sketch:' + task.text, 'drawing', state.ticket);
      state.result = 'compare';
      showTask('#next');
      break;
    case 'recognize':
      recognizeSketch(item => { state.recognized = item; showTask('#next'); });
      break;
    case 'adaptive': adaptiveRound(); break;
    case 'undo': undo(); break;
    case 'print': window.print(); break;
    case 'next': case 'new': case 'again': advance(button.id); break;
  }
});

document.querySelectorAll('[data-icon]').forEach(el => el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon)));
document.addEventListener('click', e => {
  const button = e.target.closest('[data-clip]');
  if (button) play(button);
});
$('.help').onclick = () => { stopAudio(); $('#help').showModal(); };

function openPage() {
  stopAudio();
  closeRoundDialogs();
  const page = ['#woerter', '#zeichnen'].includes(location.hash) ? location.hash : '#hoeren';
  document.querySelectorAll('nav a').forEach(link => {
    if (link.hash === page) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  const words = page === '#woerter';
  $('#change-round').hidden = words;
  $('#game').hidden = words;
  $('#words').hidden = !words;
  if (words) return renderWords();
  drawing = page === '#zeichnen';
  state = drawing ? test : training;
  $('#intro').textContent = drawing ? 'Hör zu und zeichne den Gegenstand an die richtige Stelle.'
    : 'Hör zu und stelle den Gegenstand an den richtigen Platz.';
  showTask();
  if (state.complete) finish();
}

window.addEventListener('hashchange', openPage);
openPage();
