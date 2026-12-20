import { $, icon } from '../common.js';
import { wallet, change } from '../wallet.js';
import { items, spots, fish, missingItem, logFish, areas } from './tackle.js';
import { cast, tick, hook } from './game.js';
import { fishArt } from './art.js';

const action = $('#action');
const scene = $('#scene');
const note = $('#instructions');
let selected = 0;
let game, frame, last, held = false, pulse = 0, reelingPress = false;
const live = () => ['cast','wait','bite','fight'].includes(game?.phase);
const reach = () => items[wallet().equipped.rod].value;
const place = () => spots[selected];
const missing = spot => missingItem(spot,wallet().equipped,wallet().owned);
const locked = () => missing(place());
export const currentSpot = () => selected;

function drawMarkers() {
  $('#markers').innerHTML = spots.filter(s=>s.zone === place().zone).map(spot =>
    `<button style="left:${spot.x/10}%;top:${spot.y/5.4}%" data-spot="${spot.index}"
    aria-pressed="${selected === spot.index}" aria-label="${spot.name}, ${spot.distance} Meter${missing(spot) ? ', ' + missing(spot).name + ' nötig' : ''}">
    ${missing(spot) ? '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3"/></svg>' : ''}${spot.distance} m</button>`
  ).join('');
}

function panel() {
  const active = live();
  const phase = game?.phase;
  const fighting = phase === 'fight';
  $('#markers').hidden = active;
  $('.hut').hidden = active;
  $('#cancel').hidden = !active;
  $('#meters').hidden = !fighting;
  $('#shadow-fish').style.display = fighting ? '' : 'none';
  action.classList.toggle('hold', fighting);
  action.disabled = phase === 'wait' || phase === 'cast';
  scene.dataset.phase = phase || 'idle';
  if (!active) drawMarkers();
  const spot = place();
  const badge = `<span class="spot-label">${spot.name} · ${spot.distance} m</span>`;
  let title, hint, button, detail = '';
  switch (phase) {
    case 'cast':
    case 'wait':
      title = 'Schau auf den Schwimmer';
      hint = 'Wenn er abtaucht, tippe schnell auf «Anschlagen».';
      button = 'Warten …';
      break;
    case 'bite':
      title = 'Es beisst!';
      hint = 'Jetzt anschlagen, bevor der Fisch den Köder loslässt.';
      button = 'Jetzt anschlagen!';
      break;
    case 'fight':
      title = 'Fisch am Haken!';
      hint = 'Halte die Taste unten gedrückt. Lass bei hoher Spannung kurz los.';
      button = 'Einholen · halten';
      break;
    case 'caught':
      title = fish[game.id].name + ' · ' + game.cm + ' cm';
      detail = fishArt(fish[game.id]);
      hint = game.message;
      button = 'Noch ein Wurf';
      break;
    case 'missed':
    case 'lost':
    case 'escaped':
      title = 'Entwischt!';
      hint = phase === 'missed' ? 'Schlage an, sobald der Schwimmer untertaucht.' :
        phase === 'lost' ? 'Hole den Fisch zwischendurch ein, sonst schwimmt er davon.' :
        'Die Schnur war zu straff. Lass beim nächsten Mal schon im gelben Bereich los.';
      button = 'Noch einmal';
      break;
    default:
      title = locked() ? (spot.zone==='fluss' ? 'Zu weit für deine Rute' : 'Noch gesperrt') : 'Bereit zum Angeln?';
      if (locked()) {
        const item = locked();
        hint = spot.zone==='fluss' ? `Deine Rute reicht ${reach()} m weit. Mit «${item.name}» erreichst du diesen Platz.` :
          `Dir fehlt noch «${item.name}». Im Angelladen siehst du, was du für diesen Platz brauchst.`;
        button = spot.zone==='fluss' ? 'Ruten ansehen' : 'Zur Reiseausrüstung';
      } else {
        hint = spot.zone==='fluss' ? 'Wähle einen Platz im Wasser. Wirf aus und warte auf einen Biss.' : areas[spot.zone].intro;
        button = spot.zone==='ice' ? 'Ins Eisloch lassen' : 'Auswerfen';
      }
      detail = `<div class="local-fish">${spot.species.map(i =>
        `<div>${fishArt(fish[i])}<span>${fish[i].name}</span></div>`).join('')}</div>`;
  }
  note.innerHTML = `${badge}<h2>${title}</h2>${detail}<p>${hint}</p>`;
  action.innerHTML = (phase === 'bite' ? icon('spark') : '') + button;
}

function paint(time) {
  const spot = place();
  const phase = game?.phase;
  const t = game?.elapsed || 0;
  const flight = phase === 'cast' ? Math.min(t/.8,1) : 1;
  const fighting = phase === 'fight';
  const pull = fighting ? game.progress/100 : 0;
  const strength = fighting ? game.tension/100 : 0;
  const lift = phase === 'cast' ? Math.sin(flight*Math.PI) : 0;
  const bend = fighting ? 25*strength + 6*Math.sin(t*10) : 0;
  const tipX = 343 - lift*67 + bend;
  const tipY = 149 - lift*45 + bend*1.6;
  const curve = `M202 309 Q${282-lift*54} ${211-lift*51-bend} ${tipX} ${tipY}`;
  $('#pole').setAttribute('d',curve);
  $('#pole-shadow').setAttribute('d',curve);
  let x = 343 + flight*(spot.x-343);
  let y = 266 + flight*(spot.y-266) - lift*177;
  if (!live()) {
    x = 343;
    y = 266;
  } else if (phase === 'wait') {
    y += 4*Math.sin(time/260);
    x += 5*Math.sin(time/470);
  } else if (phase === 'bite') {
    y += 12*Math.sin(t*17);
    x += 6*Math.sin(t*15);
  } else if (fighting) {
    if (spot.zone === 'ice') {
      x += Math.sin(t*6)*30*(1-pull);
      y += Math.cos(t*6)*9;
    } else {
      x += (300-spot.x)*pull;
      y += (395-spot.y)*pull + 20*Math.sin(t*5);
    }
    $('#shadow-fish').setAttribute('transform', `translate(${x+20} ${y+16}) rotate(${Math.cos(t*6)*19})`);
    $('#progress-fish').style.width = game.progress + '%';
    $('#percent').textContent = Math.floor(game.progress) + ' %';
    $('#strain').style.width = game.tension + '%';
    const hot = game.tension >= 65;
    $('#strain').style.background = game.tension > 83 ? '#e74b35' : hot ? '#efaa27' : '#24a58b';
    const warning = hot ? 'Loslassen!' : 'Einholen';
    if ($('#warning').textContent !== warning) $('#warning').textContent = warning;
    action.classList.toggle('hot',hot);
  }
  $('#wire').setAttribute('d', `M${tipX} ${tipY} Q${(tipX+x)/2} ${(tipY+y)/2+(fighting?1:19)} ${x} ${y-30}`);
  $('#float').setAttribute('transform', `translate(${x} ${y})`);
  $('#ripples').style.display = live() && flight >= 1 ? '' : 'none';
  const splash = phase === 'bite' || fighting && Math.sin(t*7) > .55 || phase === 'wait' && t < .4;
  $('#splash').style.display = splash ? '' : 'none';
  $('#splash').setAttribute('transform', `translate(${x} ${y}) scale(${.7+.3*Math.sin(t*14)})`);
}

function release() {
  held = false;
  action.classList.remove('pulling');
}

function loop(now) {
  let remaining = Math.min(.12,Math.max(0,(now-last)/1000));
  last = now;
  const phase = game.phase;
  while (remaining > 0 && live()) {
    const step = Math.min(remaining,1/60);
    tick(game,step,held || now < pulse);
    remaining -= step;
  }
  if (!live()) {
    release();
    action.classList.remove('hot');
    if (game.phase === 'caught') {
      const landed = game;
      landed.message = 'Petri Heil!';
      change(state => logFish(state,landed), {action:'catch',id:landed.id,cm:landed.cm}).then(message => {
        landed.message = message || 'Fang konnte nicht gespeichert werden.';
        if (landed === game) panel();
      });
    }
  }
  if (phase !== game.phase) panel();
  paint(now);
  if (live()) frame = requestAnimationFrame(loop);
}

export function stop() {
  cancelAnimationFrame(frame);
  game = null;
  release();
  pulse = 0;
  action.classList.remove('hot');
}

export function showRiver() {
  if (live()) return;
  const area = areas[place().zone];
  scene.dataset.area = place().zone;
  scene.style.backgroundImage = 'url("assets/fishing/' + area.image + '.svg")';
  scene.setAttribute('aria-label','Angelplätze · ' + area.name);
  $('.hut').href = place().zone === 'fluss' ? '#shop' : '#shop-'+place().zone;
  $('#pole').setAttribute('stroke', place().zone === 'nova' ? '#59ffed' : items[wallet().equipped.rod].color);
  $('#reel').setAttribute('fill', items[wallet().equipped.reel].color);
  panel();
  paint(0);
}

function reset() {
  stop();
  showRiver();
}

export function selectSpot(index) {
  selected = index;
  reset();
}

function activate() {
  if (game?.phase === 'bite') {
    hook(game);
    panel();
    paint(performance.now());
  } else if (!live()) {
    if (locked()) {
      location.hash = place().zone === 'fluss' ? 'shop-rod' : 'shop-'+place().zone;
      return;
    }
    const seed = crypto.getRandomValues(new Uint32Array(1))[0];
    game = cast(place(),wallet().equipped,seed,wallet().owned);
    panel();
    last = performance.now();
    frame = requestAnimationFrame(loop);
  }
}

function pull() {
  held = true;
  action.classList.add('pulling');
  pulse = performance.now()+240;
}

$('#markers').onclick = e => {
  const btn = e.target.closest('[data-spot]');
  if (!btn || live()) return;
  selectSpot(Number(btn.dataset.spot));
  $('[data-spot="' + selected + '"]').focus({preventScroll:true});
};
$('#cancel').onclick = reset;
action.onclick = event => {
  // A press that landed a fish must not cast again when the button is released.
  if (event.detail && reelingPress) return;
  if (game?.phase === 'fight') {
    if (!event.detail) pulse = performance.now()+300;
  } else activate();
};
action.onpointerdown = event => {
  reelingPress = game?.phase === 'fight' && event.button === 0;
  if (!reelingPress) return;
  action.setPointerCapture(event.pointerId);
  pull();
};
action.onpointerup = action.onpointercancel = action.onlostpointercapture = release;
action.oncontextmenu = event => event.preventDefault();
window.addEventListener('blur',release);
window.addEventListener('keydown', e => {
  if (e.code !== 'Space' || $('#river').hidden || $('dialog[open]') ||
      e.target.closest('a,button:not(#action)')) return;
  e.preventDefault();
  if (e.repeat) return;
  if (game?.phase === 'fight') pull();
  else activate();
});
window.addEventListener('keyup', e => { if (e.code === 'Space') release(); });
export function pause() {
  release();
  cancelAnimationFrame(frame);
}
export function resume() {
  if (live() && !document.hidden && !$('dialog[open]')) {
    cancelAnimationFrame(frame);
    last = performance.now();
    frame = requestAnimationFrame(loop);
  }
}
document.addEventListener('visibilitychange', () => document.hidden ? pause() : resume());
