export const categories = { rod:'Ruten', line:'Angelschnur', bait:'Köder', reel:'Rollen' };
export const slots = Object.keys(categories);
export const starter = { rod:'bach', line:'mono', bait:'worm', reel:'easy' };

// Prices, reach and handling are game values. Each item belongs to exactly one slot.
export const gear = [
  ['bach', 'rod', 'Bachrute', 'Teleskop · 1.80 m', 0, 8, '#279477'],
  ['light', 'rod', 'Alpen Light', 'Ultralight · 2.10 m', 25, 14, '#4177dd'],
  ['spin', 'rod', 'Aare Spin', 'Spinnrute · 2.40 m', 55, 21, '#ec6743'],
  ['summit', 'rod', 'Gipfel Pro', 'Weitwurfrute · 2.90 m', 95, 30, '#8249c4'],
  ['mono', 'line', 'Mono Klar', 'Monofil · 0.18 mm', 0, 0, '#439bc3'],
  ['flex', 'line', 'Bergbach Flex', 'Monofil · 0.25 mm', 15, 15, '#29a37a'],
  ['fluoro', 'line', 'Kristall', 'Fluorocarbon · 0.30 mm', 35, 30, '#756add'],
  ['braid', 'line', 'Flusskraft X8', 'Geflochten · 0.22 mm', 70, 45, '#cf5a41'],
  ['worm', 'bait', 'Regenwurm', 'Naturköder', 0, 0, '#e57469'],
  ['spinner', 'bait', 'Goldspinner', 'Spinner · 4 g', 10, 1, '#efaa28'],
  ['shad', 'bait', 'Gummifisch', 'Softbait · 7 cm', 30, 2, '#52af6f'],
  ['wobbler', 'bait', 'Blitzwobbler', 'Wobbler · 10 cm', 50, 3, '#477acb'],
  ['easy', 'reel', 'Bach 1000', 'Stationärrolle · 1000', 0, 0, '#4c95bb'],
  ['swift', 'reel', 'Wirbel 2000', 'Spinnrolle · 2000', 20, 20, '#27a488'],
  ['aqua', 'reel', 'Strom 2500', 'Spinnrolle · 2500', 45, 40, '#995ac6'],
  ['turbo', 'reel', 'Alpen 4000', 'Stationärrolle · 4000', 80, 60, '#ec8949']
].map(([id,slot,name,detail,price,value,color]) => ({id,slot,name,detail,price,value,color}));
export const items = Object.fromEntries(gear.map(item => [item.id,item]));

export const fish = [
  ['Rotauge', 14, 32, 'worm', '#879dae', '#ef643a'],
  ['Egli', 16, 40, 'spinner', '#759646', '#e55a2f'],
  ['Bachforelle', 20, 51, 'spinner', '#ab884a', '#d0893c'],
  ['Alet', 24, 58, 'worm', '#708f88', '#e36d39'],
  ['Zander', 37, 79, 'shad', '#769b86', '#8da096'],
  ['Regenbogenforelle', 30, 65, 'spinner', '#599fa5', '#be6e80'],
  ['Hecht', 53, 113, 'wobbler', '#5a8a55', '#cf983c'],
  ['Wels', 67, 149, 'shad', '#536d77', '#617877']
].map(([name,min,max,bait,color,fin],id) => ({id,name,min,max,bait,color,fin}));

export const spots = [
  {name:'Schilfufer', distance:8, x:414, y:406, species:[0,1]},
  {name:'Steininsel', distance:14, x:564, y:302, species:[2,3]},
  {name:'Tiefe Rinne', distance:21, x:751, y:421, species:[4,5]},
  {name:'Brückenbogen', distance:30, x:868, y:246, species:[6,7]}
];

export function benefit(item) {
  switch (item.slot) {
    case 'rod': return `Bis ${item.value} m · ${spots.find(s => s.distance === item.value).name}`;
    case 'line': return item.value ? `${item.value} % weniger Spannungsanstieg` : 'Normale Belastbarkeit';
    case 'reel': return item.value ? `${item.value} % schneller einholen` : 'Normales Einholtempo';
    case 'bait': return 'Lockt ' + new Intl.ListFormat('de-CH').format(fish.filter(f => f.bait === item.id).map(f => f.name)) + ' an';
  }
}

export const key = 'lernhaus.angeln.v1';
export function restore(data = {}) {
  const state = {
    coins: Number.isSafeInteger(data?.coins) && data.coins >= 0 ? data.coins : 0,
    equipped:{...starter}, owned:Object.values(starter), catches:{}, day:'', paid:[]
  };
  for (const item of gear) {
    if (!item.price || !Array.isArray(data?.owned) || !data.owned.includes(item.id)) continue;
    state.owned.push(item.id);
    if (data.equipped?.[item.slot] === item.id) state.equipped[item.slot] = item.id;
  }
  for (const {id,min,max} of fish) {
    const entry = data?.catches?.[id];
    if (Number.isSafeInteger(entry?.count) && entry.count > 0 && Number.isInteger(entry.best) &&
        entry.best >= min && entry.best <= max) state.catches[id] = {count:entry.count,best:entry.best};
  }
  if (typeof data?.day === 'string' && Array.isArray(data.paid)) {
    state.day = data.day;
    state.paid = data.paid.filter(k => typeof k === 'string');
  }
  return state;
}

export function earn(state, day, task, amount) {
  if (state.day !== day) {
    state.day = day;
    state.paid = [];
  }
  if (state.paid.includes(task)) return 0;
  state.paid.push(task);
  state.coins += amount;
  return amount;
}

export function equip(state, id, purchase = false) {
  const item = gear.find(g => g.id === id);
  if (!item) return false;
  if (!state.owned.includes(id)) {
    if (!purchase || state.coins < item.price) return false;
    state.coins -= item.price;
    state.owned.push(id);
  }
  state.equipped[item.slot] = id;
  return true;
}

export function logFish(state, {id,cm}) {
  const previous = state.catches[id];
  const best = Math.max(previous?.best || 0,cm);
  state.catches[id] = {best,count:(previous?.count || 0)+1};
  return !previous ? 'Neu im Fangbuch!' : cm > previous.best ? 'Neuer Rekord!' : 'Petri Heil!';
}
