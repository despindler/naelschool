import { $, icon, esc } from './common.js';
export { $, icon, esc, announce } from './common.js';
export const lesson = JSON.parse($('#lesson-data').textContent);

const audio = new Audio();
let playing;

export function stopAudio() {
  audio.pause();
  if (playing) {
    playing.classList.remove('playing');
    playing.setAttribute('aria-label', playing.dataset.label);
    playing.querySelector('.play-symbol').innerHTML = icon(playing.dataset.symbol);
    playing = undefined;
  }
  $('#audio-error').hidden = true;
}

audio.onended = stopAudio;

export function play(button) {
  const toggle = button === playing;
  stopAudio();
  if (toggle) return;
  playing = button;
  button.classList.add('playing');
  button.setAttribute('aria-label', 'Wiedergabe stoppen');
  button.querySelector('.play-symbol').innerHTML = icon('stop');
  audio.src = 'assets/audio/' + encodeURIComponent(button.dataset.clip) + '.mp3';
  audio.playbackRate = button.dataset.symbol === 'slow' ? 0.76 : 1;
  audio.play().catch(error => {
    if (error.name === 'AbortError' || playing !== button) return;
    stopAudio();
    $('#audio-error').hidden = false;
  });
}

export function listen(clip, symbol, label, content = '', classes = '') {
  return `<button class="listen ${classes}" data-clip="${esc(clip)}" data-symbol="${symbol}"
     data-label="${esc(label)}" aria-label="${esc(label)}">
     <span class="play-symbol">${icon(symbol)}</span>${content}</button>`;
}

const heights = [5,12,20,9,18,27,15,9,14,6,13,22,26,16,9,5,12,17,29,19,12,14,6,10,18,26,19,10,14,7,10,20,8,13,5];
const wave = '<span class="wave">' + heights.map(h => `<i style="height:${h}px"></i>`).join('') + '</span>';

export function player(clip, text, shown) {
  return `<div class="player">
    ${listen(clip, 'play', 'Anhören', '<strong>Anhören</strong>' + wave, 'audio-main')}
    <div class="player-tools">
      ${listen(clip, 'slow', 'Langsam anhören', 'Langsam', 'link-button')}
      ${text ? `<button class="link-button" id="reveal" aria-expanded="${shown}">${icon(shown ? 'hide' : 'eye')}Text ${shown ? 'aus' : 'zeigen'}</button>` : ''}
    </div>
    ${text ? `<p lang="fr" class="transcript" ${shown ? '' : 'hidden'}>${esc(text)}</p>` : ''}
  </div>`;
}

export function progress(current, total, title = 'Aufgabe') {
  $('#progress').innerHTML = `<div class="progress-title">${title} <b>${current} von ${total}</b></div>
    <div class="segments" aria-hidden="true">${Array.from({length: total},
      (_, i) => '<i class="' + (i < current ? 'filled' : '') + '"></i>').join('')}</div>`;
}
