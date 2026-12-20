// All exact calculations use integers with a known scale. Format only at the boundary.
export const stations = [
  ['sum', 'Plus & Minus', 'Im Kopf und schriftlich'],
  ['point', 'Punkt setzen', 'Wo gehört der Punkt hin?'],
  ['product', 'Mal & Geteilt', 'Mit Dezimalzahlen rechnen'],
  ['tens', 'Zehner & Hunderter', 'Mit 30, 60, 200 und mehr'],
  ['estimate', 'Überschlagen', 'Resultate abschätzen'],
  ['group', 'Zahlenpaare', 'Geschickt zusammenfassen'],
  ['tricks', 'Rechentricks', 'Mal 5, 50, 500, 9, 99, 999'],
  ['geometry', 'Zeichenatelier', 'Linien, Kreise und Muster']
];

export const train = stations.slice(0, -1).map(([id]) => id);
export const lengths = { tricks: 6, geometry: 5, mix: train.length };
export const size = id => lengths[id] ?? 5;

// Comparison as decimal strings also accepts comma keyboards and redundant zeroes.
export function normalise(raw) {
  const value = String(raw).trim().replace(',', '.');
  if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(value)) return null;
  const [whole, fraction = ''] = value.split('.');
  const tail = fraction.replace(/0+$/, '');
  return (whole.replace(/^0+/, '') || '0') + (tail ? '.' + tail : '');
}

function dec(n, places = 0) {
  const s = String(n).padStart(places + 1, '0');
  return places ? normalise(s.slice(0, -places) + '.' + s.slice(-places)) : s;
}

function number(text, answer, hint, work, extra = {}) {
  return { type: 'number', text, answer, hint, work, prompt: 'Rechne im Kopf.', ...extra };
}

function sum(i, v) {
  const minus = i === 1 || i === 3 || (i === 4 && v % 2);
  const op = minus ? '−' : '+';
  const sign = minus ? -1 : 1;
  const places = i < 2 ? (i === 0 ? 1 : 2) : 3;
  const scale = 10 ** places;
  const a = [34 + 7*v, 125 + 12*v, 15340 + 320*v, 20735 + 640*v, 813620 + 11340*v][i];
  const b = [29 + 2*v, 63 + 2*v, 8457 + 11*v, 8157 + 14*v, 74981 + 232*v][i];
  const f = n => dec(n, places);
  const text = f(a) + ' ' + op + ' ' + f(b);
  const answer = f(a + sign*b);
  const first = i === 1 ? Math.floor(b / 10)*10 : Math.floor(b / scale)*scale;
  const mid = f(a + sign*first);
  const label = f(a) + ' ' + op + ' ' + f(first);
  const steps = [label + ' = ' + mid, mid + ' ' + op + ' ' + f(b - first) + ' = ' + answer];
  if (i < 2) return number(text, answer, 'Zerlege ' + f(b) + ' in ' + f(first) + ' und ' + f(b - first) + '.', steps);
  if (i < 4) return number(text, answer, 'Rechne zuerst mit der ganzen Zahl, dann mit dem Rest.', steps,
    { prompt: 'Rechne in zwei Schritten.', part: {label, answer: mid} });
  return number(text, answer, 'Schreibe die Punkte untereinander. Fülle leere Stellen rechts mit Nullen auf.',
    ['Von rechts nach links rechnen. Den Punkt in derselben Spalte setzen.', text + ' = ' + answer],
    { prompt: 'Rechne schriftlich. Trage das Resultat ein.', column: [f(a), op, f(b)] });
}

function product(i, v) {
  const k = 3 + v % 6;
  const u = v + 3;
  if (i === 0) {
    const text = k + ' · ' + dec(u, 2);
    const answer = dec(k*u, 2);
    return number(text, answer, 'Rechne in Hundertsteln. Wie viele sind es zusammen?',
      [k + ' · ' + u + ' Hundertstel = ' + k*u + ' Hundertstel', text + ' = ' + answer]);
  }
  if (i === 1) {
    const text = dec(k*(u+8), 2) + ' : ' + k;
    const answer = dec(u+8, 2);
    return number(text, answer, 'Teile zuerst die Anzahl Hundertstel durch ' + k + '.',
      [k*(u+8) + ' : ' + k + ' = ' + (u+8), text + ' = ' + answer]);
  }
  if (i === 2) {
    const x = 234 + 17*v;
    const label = '20 · ' + dec(x, 2);
    const mid = dec(20*x, 2);
    const answer = dec((20+k)*x, 2);
    return number((20+k) + ' · ' + dec(x, 2), answer, 'Teile den ersten Faktor in 20 und ' + k + ' auf.',
      [label + ' = ' + mid, k + ' · ' + dec(x, 2) + ' = ' + dec(k*x, 2), mid + ' + ' + dec(k*x, 2) + ' = ' + answer],
      {prompt:'Zerlege den ersten Faktor.', part:{label, answer:mid}});
  }
  const x = i === 3 ? 110 + v*10 + 3 : 3127 + 136*v;
  const p = i === 3 ? 1 : 2;
  const text = dec(k*x, p) + ' : ' + k;
  const answer = dec(x, p);
  const first = Math.floor(x / 10**p);
  const label = k*first + ' : ' + k;
  const rest = dec(x % (10**p), p);
  const split = [label + ' = ' + first, dec(k*(x % (10**p)), p) + ' : ' + k + ' = ' + rest, first + ' + ' + rest + ' = ' + answer];
  if (i === 3) return number(text, answer, 'Zerlege die Zahl in zwei Teile, die du gut durch ' + k + ' teilen kannst.', split,
    {prompt:'Rechne in zwei Schritten.', part:{label, answer:String(first)}});
  if (v % 2) {
    const result = dec(x*k, 2);
    return number(k + ' · ' + answer, result, 'Rechne zuerst ohne Punkt. Setze ihn danach wieder zwei Stellen von rechts.',
      [k + ' · ' + x + ' = ' + x*k, x*k + ' : 100 = ' + result],
      {prompt:'Rechne schriftlich.'});
  }
  return number(text, answer, 'Teile Stelle für Stelle. Setze den Punkt im Resultat, sobald du bei den Zehnteln bist.',
    [...split, 'Probe mit der Multiplikation: ' + answer + ' · ' + k + ' = ' + dec(k*x,p)],
    {prompt:'Dividiere schriftlich.'});
}

function point(i, v) {
  // The last digit is nonzero, so removing the point leaves an unambiguous gap.
  const a = 132 + v*20;
  const k = 3 + v % 5;
  const rows = [
    [dec(a,1) + ' + 6.375', dec(a*100 + 6375,3), (Math.round(a/10) + 6)],
    [dec(a+200,1) + ' − 8.47', dec((a+200)*10 - 847,2), (Math.round(a/10) + 20 - 8)],
    [k + ' · ' + dec(a+1,2), dec(k*(a+1),2), k*Math.round((a+1)/100)],
    [dec(k*(a+1),2) + ' : ' + k, dec(a+1,2), Math.round((a+1)/100)],
    [dec(45+v*10,3) + ' + 0.208 + 0.071', dec(324+v*10,3), Math.round((324+v*10)/100)/10]
  ];
  const [text, answer, approx] = rows[i];
  return {type:'point', text, answer, digits:answer.replace('.', ''), prompt:'Tippe zwischen die Ziffern, wo der Punkt fehlt.',
    hint:'Überschlage zuerst. Das Resultat liegt ungefähr bei ' + approx + '.',
    work:[text + ' = ' + answer, 'Prüfe, ob die Grösse zu deiner Schätzung passt.']};
}

function tens(i, v, level) {
  const factors = level === 0 ? [6,3,4,7,8,2,9] : [6,3,4,7,8,2,9,5,3,4,7,6];
  const k = factors[v % factors.length];
  const div = i === 1 || i === 3 || (i === 4 && v % 2);
  const power = i < 2 ? 1 : 2;
  const factor = k*10**power;
  const simple = power === 2 && !div ? 2*(i*4 + v) : 6 + i*8 + v;
  const n = level === 0 ? simple : level === 2 ? 1427 + v*43 + i*159 :
    [124+v*3, 4+v*2, 25+v*2, 16+v, 35+2*v][i];
  const p = level === 0 ? (div ? 0 : power) : level === 2 ? (div ? 2 : 3) : [2, 2, 2, 0, 3][i];
  const x = dec(div ? n*k : n, p);
  const op = div ? ' : ' : ' · ';
  const label = div ? x + op + k : k + op + x;
  const mid = dec(div ? n : k*n,p);
  const answer = div ? dec(n,p+power) : dec(k*n,p-power);
  return number(div ? x + op + factor : factor + op + x, answer,
    'Zerlege ' + factor + ' in ' + k + ' · ' + 10**power + '. Danach nochmals ' + (div ? 'durch ' : 'mal ') + 10**power + (div ? ' teilen.' : ' rechnen.'),
    [label + ' = ' + mid, mid + op + 10**power + ' = ' + answer],
    {prompt:'Rechne in zwei Schritten.', part:{label, answer:mid}});
}

function estimate(i, v, level) {
  const m = v+2;
  if (level !== 1) {
    const big = level === 2;
    const near = m*10;
    const x = dec(near*100 + 17, 2);
    const y = dec(near*100 - 32, 2);
    const cases = big ? [
      [x + ' + ' + y + ' − 3.86', 2*near-4, near + ' + ' + near + ' − 4'],
      [x + ' − 7.96 + 19.88', near+12, near + ' − 8 + 20'],
      [y + ' · 4.98', near*5, near + ' · 5'],
      [x + ' : 4', near/4, near + ' : 4'],
      [y + ' · 0.51', near/2, near + ' : 2']
    ] : [
      [near + ' + 19', near+20, near + ' + 20'],
      [near + ' − 9', near-10, near + ' − 10'],
      ['3 · ' + (near+1), near*3, '3 · ' + near],
      [(near*2+1) + ' : 2', near, near*2 + ' : 2'],
      [dec(near*10+2,1) + ' + 4.9', near+5, near + ' + 5']
    ];
    const [text, rounded, easy] = cases[i];
    const factors = big ? [90,100,110] : [50,100,200];
    const choices = factors.map(f => String(rounded*f/100));
    choices.push(...choices.splice(0, (i+v*2) % 3));
    return {type:'estimate', text, choices, answer:String(rounded),
      prompt:'Welche Zahl liegt am nächsten am Resultat?', hint:'Rechne ungefähr mit ' + easy + '.',
      work:[easy + ' = ' + rounded, text + ' ≈ ' + rounded]};
  }
  const rows = [
    [(m*100+13) + ' + ' + (m*100+6), m*200+19, m*100+' + '+m*100, m*200],
    [dec(m*1000+217,2) + ' − 2.05', m*10+.12, (m*10+2)+' − 2', m*10],
    [(m*10+1) + ' · 39', (m*10+1)*39, m*10+' · 40', m*400],
    [(m*398+4) + ' : 19', (m*398+4)/19, m*400+' : 20', m*20],
    [dec(m*100+1,2) + ' · 0.49', (m*100+1)*49/10000, m+' · 0.5', m/2]
  ];
  const [text, exact, easy, rounded] = rows[i];
  const alternatives = [[0.5,1.5],[2,1.5],[0.25,0.5]][(v+i*2)%3];
  const choices = [rounded, ...alternatives.map(factor => rounded*factor)];
  const rotate = (2*i + Math.floor(v/2)) % 3;
  return {type:'estimate', text, choices:choices.slice(rotate).concat(choices.slice(0,rotate)).map(String),
    prompt:'Welche Zahl liegt am nächsten am Resultat?', answer:String(rounded),
    hint:'Runde auf einfache Zahlen. Rechne ungefähr mit ' + easy + '.',
    work:[easy + ' = ' + rounded, text + (i===3 ? ' ≈ ' : ' = ') + Number(exact.toFixed(4))]};
}

function group(i, v, level) {
  const x = v + 2 + i*3;
  const op = [0,2].includes(i) ? ' + ' : ' · ';
  let values, target, answer;
  if (op === ' + ') {
    const fraction = level === 0 ? (1 + v%9)*10 : 11 + (7*v+i*13)%79;
    target = x + 1;
    const extra = level === 0 ? 30 + 10*i : 141 + i*64 + v;
    const last = level === 0 ? 0 : level === 1 ? 70 : 673 + v*13;
    values = [dec(100*x+fraction,2), dec(extra,2), dec(100-fraction,2)];
    if (last) values.push(dec(last,2));
    answer = dec(100*target + extra + last,2);
  } else {
    const pairs = level === 0 ? [[2,0.5,1],[4,0.25,1],[2,5,10],[5,0.2,1],[4,2.5,10]] :
      [[4,2.5,10],[0.4,25,10],[0.8,1.25,1],[0.2,50,10],[8,0.125,1],[20,0.05,1],[0.5,20,10],[0.25,40,10]];
    const [a,b,goal] = pairs[(i+v) % pairs.length];
    target = goal;
    const last = level === 0 ? 10 : level === 1 ? 7 + i : 23 + v;
    values = [String(a), String(x), String(b)];
    if (level) values.push(dec(last,1));
    answer = dec(target*x*last,1);
  }
  const shift = (v+i) % values.length;
  const terms = values.slice(shift).concat(values.slice(0,shift));
  const prompt = 'Welche zwei Zahlen ergeben ' + (op === ' + ' ? 'als Summe ' : 'als Produkt ') + target + '?';
  return {type:'group', text:terms.join(op), terms, target, op, answer, prompt,
    hint:op === ' + ' ? 'Suche Nachkommastellen, die sich zu 1 ergänzen.' : 'Probiere zuerst einen kleinen und einen grossen Faktor.',
    work:['Beim ' + (op === ' + ' ? 'Addieren' : 'Multiplizieren') + ' darfst du die Reihenfolge ändern.', terms.join(op) + ' = ' + answer]};
}

export function pairFits(task, indices) {
  if (indices.length !== 2 || indices[0] === indices[1]) return false;
  const [a,b] = indices.map(i => Math.round(Number(task.terms[i])*1000));
  return task.op === ' + ' ? a+b === task.target*1000 : a*b === task.target*1000000;
}

function tricks(i, v, level) {
  const n = [5,9,50,99,500,999][i];
  const power = Math.floor(i/2)+1;
  const x = level === 0 ? (12 + 2*v + i)*100 : level === 2 ? 10423 + 347*v + 571*i : 1327 + 154*v + 137*i;
  const halves = i % 2 === 0;
  const mid = dec(x,3-power);
  const second = halves ? ' : 2' : ' − ' + dec(x,3);
  const label = 10**power + ' · ' + dec(x,3);
  const answer = dec(n*x,3);
  return number(n + ' · ' + dec(x,3), answer,
    'Nutze ' + n + ' = ' + 10**power + (halves ? ' : 2. Halbiere das Zwischenergebnis.' : ' − 1. Ziehe die Ausgangszahl einmal ab.'),
    [label + ' = ' + mid, mid + second + ' = ' + answer],
    {prompt:halves ? 'Rechne mit dem Doppelten und halbiere.' : 'Rechne mit einem mehr und ziehe einmal ab.', part:{label, answer:mid}});
}

function decimalTask(station, i, v, level) {
  const easy = level === 0;
  const k = 2 + (v+i)%7;
  const pointTask = station === 'point';
  const n = 11 + 10*v + 60*i + (pointTask ? 400 : 0);
  const x = pointTask ? 42 + 10*v + i*30 : 100 + 30*i + v*7;
  const p = easy ? 1 : 3;
  let text, answer, hint, work;
  if (station === 'sum' || (station === 'point' && i < 3)) {
    const minus = i%2 === 1;
    const op = minus ? ' − ' : ' + ';
    const a = easy ? x : (pointTask ? 63120 : 105080) + i*18340 + v*420;
    const b = easy ? (pointTask ? 13 + i*2 : 13 + i + 2*v) : 47935 + v*230;
    const c = easy ? 0 : 8600 + 300*i;
    const mid = minus ? a-b : a+b;
    const first = dec(a,p) + op + dec(b,p);
    text = first + (easy ? '' : ' + ' + dec(c,p));
    answer = dec(mid+c,p);
    hint = easy ? 'Rechne mit Zehnteln.' : 'Schreibe die Punkte untereinander. Rechne von links nach rechts.';
    work = [first + ' = ' + dec(mid,p)];
    if (!easy) work.push(dec(mid,p) + ' + ' + dec(c,p) + ' = ' + answer);
  } else {
    const div = i%2 === 1;
    const factor = easy ? k : k+10;
    const base = easy ? n : n*10+3;
    const first = div ? dec(base*factor,p) + ' : ' + factor : factor + ' · ' + dec(base,p);
    const mid = div ? base : base*factor;
    text = first + (easy ? '' : ' + 0.02');
    answer = dec(mid+(easy ? 0 : 20),p);
    hint = div ? 'Teile zuerst ohne Punkt, dann setze den Punkt wieder ein.' : 'Rechne zuerst ohne Punkt. Beachte dann die Anzahl Nachkommastellen.';
    work = [first + ' = ' + dec(mid,p)];
    if (!easy) work.push(dec(mid,p) + ' + 0.02 = ' + answer);
  }
  if (station === 'point') {
    return {type:'point', text, answer, digits:answer.replace('.',''), work,
      prompt:'Tippe zwischen die Ziffern, wo der Punkt fehlt.', hint:'Überschlage zuerst. ' + hint};
  }
  return number(text, answer, hint, work, {prompt:easy ? 'Rechne im Kopf.' : 'Rechne in mehreren Schritten.'});
}

const makers = {sum, point, product, tens, estimate, group, tricks};

// Each station/slot has an independent deterministic stream after the introductory rounds.
function freshTask(station, i, cycle, level) {
  let seed = (Math.imul(cycle + 1, 2654435761) + train.indexOf(station)*2191 + i*7717 + level*49333) >>> 0;
  const pick = n => {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    return Math.floor(seed / 4294967296 * n);
  };
  const extra = Math.max(0,level-2);
  const p = Math.min(3,level+1);
  const factor = 10**p;
  const fmt = n => dec(n,p);
  if (station === 'group') {
    const task = group(i, pick(40) + 6*level, Math.min(level,2));
    if (level > 0) {
      const amount = 1 + pick(99 + 100*level);
      const plus = task.op === ' + ';
      task.terms.push(dec(amount,extra ? 2 : 1));
      task.text = task.terms.join(task.op);
      const left = Math.round(Number(task.answer)*100);
      const right = amount * (extra ? 1 : 10);
      task.answer = plus ? dec(left+right,2) : dec(left*right,4);
    }
    return task;
  }
  if (station === 'estimate') {
    const near = (5 + pick(30+40*level))*10;
    const k = 2 + pick(level ? 8 : 4);
    const a = dec(100*near + 1 + pick(80),2);
    const b = dec(100*near - 1 - pick(80),2);
    const [text, simple, target] = [
      [a + ' + ' + b, near + ' + ' + near, 2*near],
      [a + ' − ' + k + '.09', near + ' − ' + k, near-k],
      [a + ' · ' + k, near + ' · ' + k, near*k],
      [dec(100*near*k+1+pick(90),2) + ' : ' + k, near*k + ' : ' + k, near],
      [b + ' · 0.5', near + ' : 2', near/2]
    ][i];
    const shift = extra ? ' + ' + k + '.03' : '';
    const key = target + (extra ? k : 0);
    const gap = Math.max(3,Math.ceil(key/[2,4,6,10,18][level]));
    const choices = [String(key-gap),String(key+gap)];
    choices.splice(pick(3),0,String(key));
    return {type:'estimate', text:text+shift, choices, answer:String(key),
      prompt:'Welche Zahl liegt am nächsten am Resultat?', hint:'Runde die Zahlen vor dem Rechnen.',
      work:[simple + (extra ? ' + '+k : '') + ' = ' + key]};
  }
  if (station === 'tricks') {
    const v = pick(1000);
    const task = tricks(i,v % (level ? 300 : 80),Math.min(level,2));
    if (!extra) return task;
    const amount = 1 + pick(900*extra);
    const out = dec(Math.round(Number(task.answer)*1000)+amount,3);
    return number(task.text + ' + ' + dec(amount,3), out, task.hint,
      [...task.work, task.answer + ' + ' + dec(amount,3) + ' = ' + out],
      {prompt:'Nutze den Rechentrick und rechne dann weiter.'});
  }
  if (station === 'tens') {
    const power = i < 2 ? 10 : 100;
    const k = 2 + pick(8);
    const div = i === 1 || i === 3 || (i === 4 && pick(2));
    const units = 1 + pick([49,290,990,4990,9990][level]);
    const places = div ? Math.min(level,2) : (power === 100 ? 2 : 1) + Number(level>=2);
    const input = dec(div ? units*k : units,places);
    const text = div ? input + ' : ' + k*power : k*power + ' · ' + input;
    const label = div ? input + ' : ' + k : k + ' · ' + input;
    const mid = dec(div ? units : units*k,places);
    const answer = dec(div ? units : units*k*power,places + (div ? (power===10 ? 1 : 2) : 0));
    const add = extra ? 1+pick(900*extra) : 0;
    const suffix = add ? ' + ' + dec(add,3) : '';
    const result = dec(Math.round(Number(answer)*10000)+10*add,4);
    const steps = [label+' = '+mid,mid+(div ? ' : ' : ' · ')+power+' = '+answer];
    if (add) steps.push(answer+suffix+' = '+result);
    return number(text+suffix, result, 'Zerlege ' + k*power + ' in ' + k + ' und ' + power + '.', steps,
      level < 2 ? {part:{label,answer:mid},prompt:'Rechne in zwei Schritten.'} : {prompt:'Achte auf den Dezimalpunkt.'});
  }
  const count = [0,0,1,1,2][level];
  const max = [15,40,90,160,300][level]*factor;
  const a = 2*factor + pick(max);
  const b = 1 + pick(a-1);
  const times = station === 'product' || (station === 'point' && i >= 3);
  const k = 2 + pick([7,8,13,23,34][level]);
  const minus = i%2;
  let value = times ? (minus ? a : a*k) : (minus ? a-b : a+b);
  let text = times ? (minus ? fmt(a*k)+' : '+k : k+' · '+fmt(a)) : fmt(a)+(minus ? ' − ' : ' + ')+fmt(b);
  const work = [text+' = '+fmt(value)];
  const extend = delta => {
    const term = (delta < 0 ? ' − ' : ' + ') + fmt(Math.abs(delta));
    text += term;
    work.push(fmt(value)+term+' = '+fmt(value+delta));
    value += delta;
  };
  for (let n=0; n<count; n++) {
    const c = 1 + pick(Math.min(max,value));
    extend(n === 1 && c < value ? -c : c);
  }
  const hint = times ? 'Rechne zuerst mal oder geteilt. Beachte die Nachkommastellen.' :
    'Schreibe die Punkte untereinander. Rechne von links nach rechts.';
  if (station === 'point') {
    if (value % factor === 0) extend(1);
    const answer = fmt(value);
    return {type:'point', text, answer, digits:answer.replace('.',''), work, hint,
      prompt:'Setze den fehlenden Dezimalpunkt.'};
  }
  return number(text, fmt(value), hint, work, {prompt:count ? 'Rechne Schritt für Schritt.' : 'Finde das Resultat.'});
}

// A new visit to a station varies the numbers while retaining the sequence of skills.
export const variants = 32;
export function round(id, seed, level = 1) {
  return Array.from({length:size(id)}, (_, slot) => {
    const station = id === 'mix' ? train[slot] : id;
    const index = id === 'mix' ? (seed + slot) % size(station) : slot;
    // In a mix, traverse each slot before advancing its variant.
    const cycle = id === 'mix' ? Math.floor(seed/size(station)) : seed;
    const v = (cycle + (id === 'mix' ? 0 : slot*5)) % variants;
    const task = level >= 3 || cycle >= variants ? freshTask(station,index,cycle,level)
      : level !== 1 && ['sum','point','product'].includes(station)
      ? decimalTask(station, index, v, level) : makers[station](index, v, level);
    // In the mixed round the learner chooses a strategy before seeing the worked steps.
    if ((id === 'mix' || level >= 2) && task.part) {
      delete task.part;
      task.prompt = 'Finde einen geschickten Rechenweg.';
    }
    return {...task, station};
  });
}
