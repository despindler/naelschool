import { signedIn, initial, send } from './profile.js';
import { roundSize } from './rules.js';

export const skills = {floor:'Stockwerk', room:'Zimmer', item:'Gegenstand', place:'Platz'};
const key = 'lernhaus.french.maison.v1';

function emptyRecord() {
  return {recent: [], seed: 0};
}

function loadRecord() {
  if (signedIn) return {...emptyRecord(), ...initial.fr};
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && Array.isArray(saved.recent) && saved.recent.length <= 10 &&
        saved.recent.every(row => Array.isArray(row) && row.length <= 4 &&
          row.every(skill => Object.hasOwn(skills, skill))) &&
        Number.isInteger(saved.seed) && saved.seed >= 0 && saved.seed < 1000000) return saved;
  } catch { /* Storage may be disabled in a private browser. */ }
  return emptyRecord();
}

export const record = loadRecord();
if (signedIn) document.addEventListener('profilerefresh', event => {
  for (const field of Object.keys(record)) delete record[field];
  Object.assign(record, emptyRecord(), event.detail.fr);
});
function save(event) {
  if (signedIn) {
    send(event);
    return;
  }
  try { localStorage.setItem(key, JSON.stringify(record)); }
  catch { /* The current tab can still adapt. */ }
}

export function remember(missed) {
  record.recent = [...record.recent, missed].slice(-10);
  save({action:'remember',missed});
}

export function resetRecord() {
  for (const field of Object.keys(record)) delete record[field];
  Object.assign(record, emptyRecord());
  save({action:'resetFrench'});
  if (!signedIn) send({action:'resetFrench'});
}

export function nextSeed(key = 'seed') {
  record[key] = ((record[key] || 0) + 1) % 1000000;
  save({action:'advance', key});
  return record[key];
}

export function advice(recent) {
  const counts = Object.keys(skills).map(skill =>
    ({skill, count: recent.filter(wrong => wrong.includes(skill)).length}));
  const most = counts.reduce((a,b) => b.count > a.count ? b : a);
  const focus = most.count >= 2 ? most.skill : 'mix';
  const guided = recent.slice(-5).filter(wrong => wrong.length > 0).length >= 2;
  return {focus, guided, correct: recent.filter(wrong => !wrong.length).length, counts};
}

// Stable, repeatable choices. A contrast pair changes only the clue being practised.
export function localRound(catalog, focus, seed, level = 1) {
  if (level >= 2 && focus === 'mix') focus = ['item','place','floor','room'][seed % 4];
  const room = (seed * 3 + Math.floor(seed / 10)) % 10;
  const anchor = 100 + (seed * 70) % 200;
  const first = anchor + room;
  const adjacent = room >= 8 ? room - 2 : room + 2;
  const pairs = {
    floor: [first, anchor + adjacent],
    room: [first, anchor + (room ^ 1)],
    item: ((seed + Math.floor(seed/4)) % 2 ? [110,250] : [150,180]).map(id => id + room),
    place: ((seed + Math.floor(seed/4)) % 2 ? [190,270] : [110,260]).map(id => id + room),
    mix: [],
  };
  const ids = pairs[focus];
  if (seed % 4 >= 2) ids.reverse();
  for (let i = 0; ids.length < roundSize; i++) {
    const position = seed * 37 + i * 43;
    const easy = [100,110,120,130,150,160,180,200];
    const id = level === 0 ? easy[Math.floor(position/10) % easy.length] + position%10 :
      100 + position % 200;
    if (!ids.includes(id)) ids.push(id);
  }
  return ids.map(id => catalog[id]);
}

export function prepareRound(tasks, seed, guided) {
  return tasks.map((task, index) => {
    const options = [...task.options];
    const offset = (seed + index * 3) % options.length;
    options.push(...options.splice(0, offset));
    if (guided && index < 3) {
      const other = options.find(item => item !== task.item);
      return {...task, options: (index + seed) % 2 ? [other, task.item] : [task.item, other]};
    }
    return {...task, options};
  });
}

// Use only the six objects that can actually be the target of a recording.
const objects = ['chaise','plante','fauteuil','lampe','corbeille','tapis'];
export function atLevel(task, level, seed) {
  if (level === 1) return task;
  const salt = seed*7919 + Number(task.id)*43;
  const extras = shuffled(['lit','commode','piano','armoire','etagere','table'], salt*17);
  const pool = [...objects, ...extras.slice(0,Math.max(0,level-2)*2)];
  const others = shuffled(pool.filter(id => id !== task.item), salt);
  return {...task, options:shuffled([task.item, ...others.slice(0, level*2 + 1)], salt*13)};
}

function shuffled(items, seed) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor(seed / 4294967296 * (i+1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Deal every word once before reshuffling, even when the last hand is shorter.
export function wordRound(groups, group, seed, level) {
  const pools = groups.map(g => Object.entries(g.items).map(([id,[fr,de]]) => ({id,fr,de})));
  const all = pools.flat();
  const pool = pools[group] ?? all;
  const hands = Math.ceil(pool.length / roundSize);
  const offset = (seed % hands) * roundSize;
  const order = shuffled(pool, (Math.floor(seed / hands) + 1)*7919 + group);
  return order.slice(offset, offset + roundSize).map((word, i) => {
    const salt = (seed+1)*1597 + i*397;
    const choices = [word];
    for (const other of [...shuffled(pool, salt), ...shuffled(all, salt)]) {
      if (choices.some(w => w.de === other.de)) continue;
      if (['a','dans'].includes(word.id) && ['a','dans'].includes(other.id)) continue;
      choices.push(other);
      if (choices.length === 2 + level) break;
    }
    return {...word, choices:shuffled(choices, salt*13)};
  });
}
