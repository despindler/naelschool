import { $, announce } from './ui.js';
import { labels, places, floors, roomList, sameSpot, sketchPosition, mistakes } from './rules.js';

export function furniture(name, css = '') {
  return `<svg class="furniture ${css}" viewBox="0 0 100 100" aria-hidden="true">
    <use href="assets/furniture.svg#${name}"></use></svg>`;
}

function roomContents(anchor) {
  if (anchor === 'pair') return furniture('lit', 'fixed pair-first') + furniture('armoire', 'fixed pair-last');
  return furniture(anchor, 'fixed fixed-' + anchor);
}

function target(location, choice, active, result) {
  const {floor, room, anchor, place} = location;
  const selected = sameSpot(location, choice);
  const aria = `${floors[floor]}${floor > 0 ? ' Stock' : ''}, Zimmer ${places[room]}, ${labels[anchor]}, ${places[place]}`;
  const classes = ['spot', 'spot-' + place, selected && 'selected', selected && result].filter(Boolean).join(' ');
  const contents = selected && choice.item ? furniture(choice.item, 'placed') : '<span aria-hidden="true">+</span>';
  if (!active) return selected ? `<div class="${classes}" role="img" aria-label="${aria}">${contents}</div>` : '';
  return `<button class="${classes}" data-place="${place}" data-floor="${floor}" data-room="${room}"
    aria-label="${aria}" aria-pressed="${selected}">${contents}</button>`;
}

export function renderHouse(task, choice, active, result = '') {
  const rooms = roomList(task);
  const house = $('#house');
  house.classList.toggle('ready', Boolean(choice.item && active));
  house.innerHTML = rooms.map((location, i) => {
    const {floor, room, anchor, spots} = location;
    const spotButtons = spots.map(place => target({...location, place}, choice, active, result));
    return `<div class="room room-${i}" role="group" aria-label="${floors[floor]}, Zimmer ${places[room]}">
      ${room === 'left' ? `<span class="floor-label">${floors[floor]}</span>` : ''}
      <div class="wall" aria-hidden="true"></div>${roomContents(anchor)}${spotButtons.join('')}
    </div>`;
  }).join('');
}

const canvas = $('#drawing');
const ctx = canvas.getContext('2d');
const strokes = [];
let pointer = null;

function point(e) {
  const bounds = canvas.getBoundingClientRect();
  return [(e.clientX - bounds.left) * canvas.width / bounds.width,
    (e.clientY - bounds.top) * canvas.height / bounds.height];
}

function line(start, end) {
  ctx.beginPath();
  ctx.moveTo(...start);
  ctx.lineTo(...end);
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#243cc3';
  ctx.stroke();
}

canvas.onpointerdown = e => {
  if (e.button !== 0 || pointer !== null || canvas.classList.contains('locked')) return;
  pointer = e.pointerId;
  canvas.setPointerCapture(pointer);
  const p = point(e);
  strokes.push([p]);
  line(p, p);
  $('#undo').disabled = false;
};
canvas.onpointermove = e => {
  if (pointer !== e.pointerId) return;
  const stroke = strokes.at(-1);
  const next = point(e);
  line(stroke.at(-1), next);
  stroke.push(next);
};
canvas.onlostpointercapture = () => { pointer = null; };

export function undo(clear = false) {
  if (clear) strokes.length = 0;
  else strokes.pop();
  pointer = null;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  strokes.forEach(stroke => stroke.forEach((p, i) => line(stroke[i-1] || p, p)));
  if ($('#undo')) $('#undo').disabled = !strokes.length;
  if (!clear) announce('Letzter Strich entfernt');
}
export const hasDrawing = () => strokes.length > 0;

function bounds() {
  let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
  for (const stroke of strokes) {
    for (const [x,y] of stroke) {
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
  return {left, top, right, bottom, width:right-left, height:bottom-top};
}

export function checkSketch(task) {
  if (!hasDrawing()) return {message:''};
  const box = bounds();
  const area = canvas.getBoundingClientRect();
  const x = area.left + (box.left + box.right) * area.width / (2 * canvas.width);
  const y = area.top + (box.top + box.bottom) * area.height / (2 * canvas.height);
  const unclear = 'Ich kann den Platz nicht sicher erkennen. Vergleiche deine Skizze mit dem grünen Feld.';
  if (Math.max(box.width, box.height) < 10) return {message:unclear};
  const rooms = roomList(task);
  for (const [i, element] of document.querySelectorAll('#house .room').entries()) {
    const rect = element.getBoundingClientRect();
    const {floor, room, anchor} = rooms[i];
    const place = sketchPosition(anchor, (x - rect.left) / rect.width, (y - rect.top) / rect.height);
    if (!place || box.width * area.width > canvas.width * rect.width * .75 ||
        box.height * area.height > canvas.height * rect.height * 1.2) continue;
    const errors = mistakes(task, {floor, room, place, item:task.item});
    if (!errors.length) return {correct:true, message:'Dein Platz stimmt! Vergleiche noch den Gegenstand.'};
    const names = {floor:'das Stockwerk', room:'das Zimmer', place:'die Position im Zimmer'};
    return {message:'Vergleiche noch einmal ' + new Intl.ListFormat('de-CH').format(errors.map(k => names[k])) + '.'};
  }
  return {message:unclear};
}

// Local preview and transmitted bitmap are the very same black-and-white pixels.
export function sketchPreview(preview) {
  const box = bounds();
  const size = 160;
  preview.width = preview.height = size;
  const pen = preview.getContext('2d');
  const scale = 142 / Math.max(box.width, box.height, 10);
  pen.setTransform(scale, 0, 0, scale, 80 - scale*(box.left + box.right)/2, 80 - scale*(box.top + box.bottom)/2);
  pen.lineWidth = 4 / scale;
  pen.lineCap = pen.lineJoin = 'round';
  for (const stroke of strokes) {
    pen.beginPath();
    pen.moveTo(...stroke[0]);
    stroke.forEach(p => pen.lineTo(...p));
    pen.stroke();
  }
  const image = pen.getImageData(0,0,size,size);
  const packed = new Uint8Array(size * size / 8);
  for (let i = 0; i < size * size; i++) {
    const white = image.data[4*i + 3] < 100;
    if (white) packed[i >> 3] |= 128 >> (i % 8);
    image.data.fill(white ? 255 : 0, 4*i, 4*i+3);
    image.data[4*i+3] = 255;
  }
  pen.putImageData(image,0,0);
  return btoa(String.fromCharCode(...packed));
}
