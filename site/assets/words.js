import { level, promotion, endless, progressLevel } from './profile.js';
import { nextSeed, wordRound } from './practice.js';
import { $, lesson, esc, icon, listen, player, stopAudio, progress, play } from './ui.js';
import { reward, attemptId } from './wallet.js';

const root = $('#words');
const entries = group => Object.entries(group.items).map(([id, [fr, de]]) => ({id, fr, de}));
let groupIndex = 0;
let covered = false;
let quiz = null;

function wordList() {
  const group = lesson.groups[groupIndex];
  const words = entries(group);
  $('#intro').textContent = 'Hör dir die französischen Wörter und Sätze an.';
  $('#progress').innerHTML = `<button class="primary" id="quiz">${icon('headphones')}Hörquiz starten</button>
    <button class="link-button" id="all-words">Alle Lernziele mischen</button>`;
  const buttons = lesson.groups.map(({book, goal}, i) =>
    `<button data-group="${i}" aria-pressed="${groupIndex === i}">${book === 'plus' ? 'Plus' : 'Lernziel'} ${goal}</button>`).join('');
  root.innerHTML = `<div class="filters">${buttons}</div>
    <div class="card word-list">
      <div class="list-title"><h2>${group.book === 'plus' ? 'Vocabulaire plus · ' : ''}Lernziel ${group.goal}</h2>
        <button id="cover" class="link-button">${icon(covered ? 'eye' : 'hide')}Deutsch ${covered ? 'zeigen' : 'abdecken'}</button>
      </div>
      ${words.map(word => `<div class="word">
        ${listen(word.id, 'sound', word.fr + ' anhören', '', 'icon-button')}
        <span lang="fr">${esc(word.fr)}</span>
        ${covered ? `<button class="uncover" data-word="${esc(word.id)}">Aufdecken</button>`
          : `<span>${esc(word.de)}</span>`}
      </div>`).join('')}
    </div>`;
}

function startQuiz(group = groupIndex) {
  const seed = (nextSeed('words' + group) + 999999) % 1000000;
  const set = wordRound(lesson.groups, group, seed, level);
  quiz = {set, group, ticket:attemptId(), step:0, correct:0, review:[], missed:false};
  renderQuiz(true);
}

function answers() {
  return quiz.set[quiz.step].choices.map(option => `<button class="translation" data-answer="${esc(option.id)}">
    ${esc(option.de)}</button>`).join('');
}

function quizTitle() {
  const {set, step} = quiz;
  $('#intro').textContent = 'Welche Übersetzung passt zum Ton?';
  progress(Math.min(step + 1, set.length), set.length, 'Hörquiz');
}

function renderQuiz(autoplay = false) {
  const {set, step, correct, review} = quiz;
  const word = set[step];
  quizTitle();
  const body = word ? `${player(word.id, '', false)}
      <div class="translations">${answers()}</div>
      <div id="quiz-status" role="status"></div>` :
    `<h2>${icon('star')}${correct} von ${set.length} gleich richtig!</h2>
      ${review.length ? '<p>Hör dir diese noch einmal an.</p>' + review.map(w =>
        listen(w.id, 'sound', w.fr, esc(w.fr) + ' · ' + esc(w.de), 'link-button')).join('') : ''}
      ${promotion(correct,set.length)}
      <button class="primary" id="quiz">Nächste Runde${icon('arrow')}</button>`;
  root.innerHTML = `<section class="card quiz">${body}
    <button id="back" class="link-button">Zurück zum Wortschatz</button></section>`;
  if (word && autoplay) {
    $('.quiz .audio-main').focus({preventScroll:true});
    play($('.quiz .audio-main'));
  }
}

function answer(button) {
  const word = quiz.set[quiz.step];
  const status = $('#quiz-status');
  button.disabled = true;
  if (button.dataset.answer !== word.id) {
    button.classList.add('incorrect');
    status.textContent = 'Hör noch einmal hin und versuche es erneut.';
    quiz.missed = true;
    return;
  }
  if (quiz.missed) quiz.review.push(word);
  else quiz.correct++;
  reward('fr:word:' + word.id, quiz.missed ? 'corrected' : 'first', quiz.ticket);
  root.querySelectorAll('.translation').forEach(el => el.disabled = true);
  button.classList.add('correct');
  status.innerHTML = `<p>Richtig! <span lang="fr">${esc(word.fr)}</span> · ${esc(word.de)}</p>
    <button id="continue" class="primary">Weiter${icon('arrow')}</button>`;
  $('#continue').focus({preventScroll:true});
}

export function renderWords() {
  stopAudio();
  if (quiz) quizTitle();
  else wordList();
}

$('main').addEventListener('click', event => {
  if (root.hidden) return;
  const btn = event.target.closest('button');
  if (!btn || btn.dataset.clip || btn.disabled) return;
  stopAudio();
  if (btn.dataset.group !== undefined) {
    groupIndex = Number(btn.dataset.group);
    wordList();
    root.querySelector('[aria-pressed=true]').focus({preventScroll:true});
  }
  if (btn.dataset.word) {
    const span = document.createElement('span');
    span.textContent = lesson.groups[groupIndex].items[btn.dataset.word][1];
    btn.replaceWith(span);
  }
  if (btn.dataset.answer) answer(btn);
  switch (btn.id) {
    case 'cover': covered = !covered; wordList(); $('#cover').focus({preventScroll:true}); break;
    case 'all-words': startQuiz(lesson.groups.length); break;
    case 'quiz': startQuiz(quiz?.group); break;
    case 'back': quiz = null; wordList(); break;
    case 'continue':
      quiz.step++;
      if (quiz.step === quiz.set.length && endless()) {
        progressLevel(quiz.correct,quiz.set.length);
        startQuiz(quiz.group);
      } else {
        quiz.ticket = attemptId();
        quiz.missed = false;
        renderQuiz(true);
      }
      break;
  }
});
