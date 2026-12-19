// All exact calculations use integers with a known scale. Format only at the boundary.
export const stations = [
  ['sum', 'Plus & Minus', 'Im Kopf und schriftlich'],
  ['point', 'Punkt setzen', 'Wo gehört der Punkt hin?'],
  ['product', 'Mal & Geteilt', 'Mit Dezimalzahlen rechnen'],
  ['tens', 'Zehner & Hunderter', 'Mit 30, 60, 200 und mehr'],
  ['estimate', 'Überschlagen', 'Resultate abschätzen'],
  ['group', 'Zahlenpaare', 'Geschickt zusammenfassen'],
  ['tricks', 'Rechentricks', 'Mal 5, 50, 500, 9, 99, 999'],
  ['geometry', 'Zeichenatelier', 'Figuren und Muster auf Papier']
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
    { prompt: 'Rechne schriftlich auf Papier. Trage das Resultat ein.', column: [f(a), op, f(b)] });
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
      {prompt:'Rechne schriftlich auf Papier.'});
  }
  return number(text, answer, 'Teile Stelle für Stelle. Setze den Punkt im Resultat, sobald du bei den Zehnteln bist.',
    [...split, 'Probe mit der Multiplikation: ' + answer + ' · ' + k + ' = ' + dec(k*x,p)],
    {prompt:'Dividiere schriftlich auf Papier.'});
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

function tens(i, v) {
  const k = [6,3,4,7,8,2,9,5,3,4,7,6][v];
  const div = i === 1 || i === 3 || (i === 4 && v % 2);
  const power = i < 2 ? 1 : 2;
  const factor = k*10**power;
  const n = [124+v*3, 4+v*2, 25+v*2, 16+v, 35+2*v][i];
  const p = [2, 2, 2, 0, 3][i];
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

function estimate(i, v) {
  const m = v+2;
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

function group(i, v) {
  const x = v+2;
  const sets = [
    [[x+'.75', '3.6', '2.25'], x+3, dec(10*x+66,1)],
    [['0.7', '4', String(x), '2.5'], 10, String(7*x)],
    [[x+'.82', '1.4', '0.3', '0.18'], x+1, dec(10*x+27,1)],
    [['0.4', String(x+10), '25'], 10, String(10*(x+10))],
    [[String(x+2), '0.8', '1.5', '1.25'], 1, dec(15*(x+2),1)]
  ];
  const [values, target, answer] = sets[i];
  const op = [0,2].includes(i) ? ' + ' : ' · ';
  const shift = (v+i) % values.length;
  const terms = values.slice(shift).concat(values.slice(0,shift));
  const prompt = 'Welche zwei Zahlen ergeben ' + (op === ' + ' ? 'als Summe ' : 'als Produkt ') + target + '?';
  return {type:'group', text:terms.join(op), terms, target, op, answer, prompt,
    hint:op === ' + ' ? 'Suche Nachkommastellen, die sich zu 1 ergänzen.' : 'Probiere zuerst einen kleinen und einen grossen Faktor.',
    work:['Beim ' + (op === ' + ' ? 'Addieren' : 'Multiplizieren') + ' darfst du die Reihenfolge ändern.', terms.join(op) + ' = ' + answer]};
}

export function pairFits(task, indices) {
  if (indices.length !== 2 || indices[0] === indices[1]) return false;
  const [a,b] = indices.map(i => Math.round(Number(task.terms[i])*100));
  return task.op === ' + ' ? a+b === task.target*100 : a*b === task.target*10000;
}

function tricks(i, v) {
  const n = [5,9,50,99,500,999][i];
  const power = Math.floor(i/2)+1;
  const x = 1327 + 154*v + 137*i;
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

const makers = {sum, point, product, tens, estimate, group, tricks};

// A new visit to a station varies the numbers while retaining the sequence of skills.
export function round(id, seed) {
  return Array.from({length:size(id)}, (_, slot) => {
    const station = id === 'mix' ? train[slot] : id;
    const index = id === 'mix' ? (seed + slot) % size(station) : slot;
    const task = makers[station](index, (seed + slot*5) % 12);
    // In the mixed round the learner chooses a strategy before seeing the worked steps.
    if (id === 'mix' && task.part) {
      delete task.part;
      task.prompt = 'Finde einen geschickten Rechenweg.';
    }
    return {...task, station};
  });
}
