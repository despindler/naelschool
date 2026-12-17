import { roundSize } from './rules.js';

export const skills = {floor:'Stockwerk', room:'Zimmer', item:'Gegenstand', place:'Platz'};
const key = 'lernhaus.french.maison.v1';

function emptyRecord() {
  return {recent: [], seed: 0};
}

function loadRecord() {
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
function save() {
  try { localStorage.setItem(key, JSON.stringify(record)); }
  catch { /* The current tab can still adapt. */ }
}

export function remember(missed) {
  record.recent = [...record.recent, missed].slice(-10);
  save();
}

export function resetRecord() {
  Object.assign(record, emptyRecord());
  save();
}

export function nextSeed() {
  record.seed = (record.seed + 1) % 1000000;
  save();
  return record.seed;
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
export function localRound(catalog, focus, seed) {
  const room = (seed * 3) % 10;
  const anchor = 100 + (seed * 70) % 200;
  const first = anchor + room;
  const adjacent = room >= 8 ? room - 2 : room + 2;
  const pairs = {
    floor: [first, anchor + adjacent],
    room: [first, anchor + (room ^ 1)],
    item: (seed % 2 ? [110,250] : [150,180]).map(id => id + room),
    place: (seed % 2 ? [190,270] : [110,260]).map(id => id + room),
    mix: [],
  };
  const ids = pairs[focus];
  if (seed % 4 >= 2) ids.reverse();
  for (let i = 0; ids.length < roundSize; i++) {
    const id = 100 + (seed * 37 + i * 43) % 200;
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
