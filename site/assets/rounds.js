import { level } from './profile.js';
import { $, lesson, icon, stopAudio } from './ui.js';
import { advice, skills, record, nextSeed, resetRecord, prepareRound, localRound } from './practice.js';
import { sketchPreview } from './house.js';

const chooser = $('#rounds');
const aiDialog = $('#ai-dialog');
let familyCode = '';
let active = null;

function recommendation() {
  const {focus, guided, counts, correct} = advice(record.recent);
  const total = record.recent.length;
  const title = focus === 'mix' ? 'Ein bunter Mix' : 'Übe weiter · ' + skills[focus];
  const description = focus === 'mix' ? 'Höre auf alle vier Hinweise.' : {
    room: 'Achte bei den ersten beiden Sätzen besonders auf links und rechts.',
    floor: 'Vergleiche die Stockwerke in den ersten beiden Sätzen.',
    item: 'Hör genau hin, welcher Gegenstand sich ändert.',
    place: 'Achte auf den Unterschied zwischen den beiden Positionen.'
  }[focus];
  $('#recommendation').innerHTML = `<section class="focus-card">
    <strong>${title}</strong>
    <p>${description}${guided && level === 1 ? ' Zum Einstieg hast du im Hörtraining nur zwei Bilder zur Wahl.' : ''}</p>
    ${total ? `<div class="record-title">${correct} von ${total} gleich richtig</div>
      ${counts.map(({skill, count}) => `<div class="record-row">
        <span>${skills[skill]}</span><meter min="0" max="${total}" value="${total-count}"></meter>
        <span>${total-count}/${total}</span></div>`).join('')}
      <button class="link-button" id="reset-record">Verlauf löschen</button>` : ''}
    </section>`;
  $('#tailored').hidden = !guided && focus === 'mix';
  $('#ai-round').hidden = !lesson.ai.enabled;
  if (total) $('#reset-record').onclick = () => {
    resetRecord();
    recommendation();
    $('#mixed').focus();
  };
}

function showRounds() {
  stopAudio();
  recommendation();
  chooser.showModal();
}

export function configureRounds(start) {
  $('#change-round').onclick = showRounds;
  $('#book-round').onclick = () => { chooser.close(); start(null); };
  const local = tailored => {
    chooser.close();
    const {focus, guided} = advice(record.recent);
    const seed = nextSeed();
    const tasks = localRound(lesson.catalog, tailored ? focus : 'mix', seed, level);
    start(prepareRound(tasks, seed, tailored && guided));
  };
  $('#tailored').onclick = () => local(true);
  $('#mixed').onclick = () => local(false);
  $('#ai-round').onclick = () => {
    chooser.close();
    const {focus, guided} = advice(record.recent);
    const seed = nextSeed();
    openAIForm({action:'round', focus, seed}, data => {
      start(prepareRound(data.tasks.map(id => lesson.catalog[id]), seed, guided));
    }, () => local(true));
  };
  return () => local(true);
}

export function recognizeSketch(onResult) {
  const pixels = sketchPreview($('#sketch-preview'));
  openAIForm({action:'sketch', pixels}, data => onResult(data.item), () => {});
}

const messages = {
  ACCESS_DENIED:'Prüfe bitte den Familiencode.',
  DAILY_LIMIT:'Das Tageslimit ist erreicht. Du kannst ohne KI weiterüben.',
  INVALID_SKETCH:'Das Bild ist zu klein. Vergleiche es mit der Lösung.',
  AI_DISABLED:'Die KI ist für diese Übung ausgeschaltet.',
  CURL_REQUIRED:'Auf dem Server fehlt die PHP-Erweiterung cURL.',
  AI_INVALID_RESULT:'Diese Antwort war nicht eindeutig. Versuche es noch einmal oder übe ohne KI.'
};

function openAIForm(body, onResult, fallback) {
  stopAudio();
  const sketch = body.action === 'sketch';
  $('#ai-title').textContent = sketch ? 'Gegenstand erkennen' : 'KI-Runde erstellen';
  $('#ai-info').textContent = sketch
    ? 'Nur dieses Bild wird an OpenAI geschickt. Sende keine Namen oder persönlichen Angaben. Die KI kann sich irren.'
    : 'OpenAI wählt fünf Aufgaben für dich aus. Dafür senden wir die Übungsthemen und den Schwerpunkt. Dein Verlauf wird nicht an OpenAI gesendet.';
  $('#sketch-preview').hidden = !sketch;
  $('#code-label').hidden = Boolean(familyCode);
  $('#family-code').disabled = Boolean(familyCode);
  $('#family-code').value = '';
  $('#ai-status').textContent = '';
  const submit = $('#ai-submit');
  const text = sketch ? 'Bild an OpenAI senden' : 'Runde mit OpenAI erstellen';
  submit.textContent = text;
  submit.disabled = false;
  $('#local-fallback').textContent = sketch ? 'Selbst vergleichen' : 'Ohne KI üben';
  $('#local-fallback').onclick = () => { aiDialog.close(); fallback(); };
  $('#ai-form .close').onclick = () => aiDialog.close();
  $('#ai-form').onsubmit = async event => {
    event.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true;
    submit.textContent = 'Einen Moment …';
    const code = familyCode || $('#family-code').value;
    const controller = new AbortController();
    active = controller;
    const timer = setTimeout(() => controller.abort(), 23000);
    try {
      const response = await fetch('api.php', {
        method:'POST', headers:{'Content-Type':'application/json', 'X-Lernhaus':'1'},
        body: JSON.stringify({...body, code}), signal:controller.signal
      });
      const data = await response.json();
      if (active !== controller || !aiDialog.open) return;
      if (!response.ok || !data.ok) throw new Error(data.error_code);
      familyCode = code;
      aiDialog.close();
      onResult(data);
    } catch (error) {
      if (active !== controller || !aiDialog.open) return;
      if (error.message === 'ACCESS_DENIED') {
        familyCode = '';
        $('#family-code').disabled = false;
        $('#code-label').hidden = false;
        $('#family-code').select();
      }
      $('#ai-status').textContent = messages[error.message] || 'Die KI ist gerade nicht erreichbar. Du kannst ohne KI weiterüben.';
      submit.disabled = false;
      submit.textContent = text;
    } finally {
      clearTimeout(timer);
    }
  };
  aiDialog.showModal();
}

aiDialog.onclose = () => {
  active?.abort();
  active = null;
  $('#family-code').value = '';
  $('#ai-form').onsubmit = null;
  $('#sketch-preview').getContext('2d').clearRect(0,0,160,160);
};

export function closeRoundDialogs() {
  chooser.close();
  aiDialog.close();
}
