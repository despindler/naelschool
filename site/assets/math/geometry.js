// Integer grid nodes allow exact checks with mouse, touch and keyboard.
const line = (a,b) => ({kind:'line',a,b});
const circle = (a,r) => ({kind:'circle',a,r});
const path = (...nodes) => nodes.slice(1).map((b,i)=>line(nodes[i],b));
const same = (a,b) => a[0] === b[0] && a[1] === b[1];

export function matches(a,b) {
  if (a.kind !== b.kind) return false;
  if (a.kind === 'circle') return same(a.a,b.a) && a.r === b.r;
  return (same(a.a,b.a) && same(a.b,b.b)) || (same(a.a,b.b) && same(a.b,b.a));
}

// A line drawn in two strokes through a grid point is the same construction.
function sections(shape) {
  if (shape.kind === 'circle') return [shape];
  const [x,y] = shape.a;
  const dx = shape.b[0]-x, dy = shape.b[1]-y;
  let n = Math.abs(dx), m = Math.abs(dy);
  while (m) [n,m] = [m,n%m];
  const point = i => [x+i*dx/n, y+i*dy/n];
  return Array.from({length:n},(_,i)=>line(point(i),point(i+1)));
}

export function checkDrawing(task, shapes) {
  const goal = task.goal.flatMap(sections);
  const drawn = shapes.flatMap(sections);
  const covered = (shape,parts) => sections(shape).every(s=>parts.some(t=>matches(s,t)));
  const missing = task.goal.filter(g => !covered(g,drawn));
  const extras = shapes.filter(s => !covered(s,goal));
  return {correct:!missing.length && !extras.length, missing, extras};
}

export function geometryRound(level=1, seed=0) {
  const flip = seed%2 === 1;
  const x = 3 + (seed+level)%3;
  const y = 2 + (seed + Math.floor(seed/3))%3;
  const span = 1 + Math.floor(seed/2)%2;
  const height = seed%2 ? 2 : 1;
  const width = 2 + Math.floor(seed/2)%2;
  const top = [x,height], left = [x-width,4], right = [x+width,4];
  const roof = path(left,top,right,left);
  if (level >= 1) roof.push(line(top,[x,4]));
  if (level >= 2) roof.push(...path(left,[x,5],right));
  if (level >= 3) roof.push(line([x,5],[x,4]));
  if (level >= 4) roof.push(circle([x,3],1));
  const center = [x,y];
  const rings = [circle(center,span)];
  if (level >= 1) rings.push(circle(center,3-span));
  if (level >= 2) rings.push(line([x-2,y],[x+2,y]));
  if (level >= 3) rings.push(line([x,y-2],[x,y+2]));
  if (level >= 4) rings.push(circle([x-1,y],1),circle([x+1,y],1));
  const wing = seed%2 && level < 2 ? 2 : 1;
  const half = path([4,1],[wing,y],[4,5]);
  if (level >= 1) half.push(line([wing,y],[4,y]));
  if (level >= 2) half.push(...path([1,y],[2,1],[4,1]));
  if (level >= 3) half.push(line([1,y],[2,5]),line([2,5],[4,5]));
  if (level >= 4) half.push(circle([2,3],1));
  const mirror = ([a,b]) => [8-a,b];
  const wave = x0 => {
    const base = flip ? 1 : 5;
    const unit = path([x0,base],[x0+1,flip ? 1+span : 5-span],[x0+2,base]);
    if (level >= 1) unit.push(line([x0,base],[x0+2,base]));
    if (level >= 2) unit.push(circle([x0+1,flip ? 4 : 2],1));
    if (level >= 4) unit.push(line([x0+1,3],[x0+1,flip ? 5 : 1]));
    return unit;
  };
  const r = level >= 2 ? 2 : span;
  const motif = [circle([x,3],r),line([x-r,3],[x+r,3])];
  if (level >= 1) motif.push(line([x,3-r],[x,3+r]));
  if (level >= 2) motif.push(...path([x-r,3],[x,1],[x+r,3]));
  if (level >= 3) motif.push(...path([x+r,3],[x,5],[x-r,3]));
  if (level >= 4) motif.push(circle([x,3],1));
  if (level >= 2 && flip) motif.push(line([x-2,3],[x+2,1]));
  return [
    {title:'Gipfel kopieren', prompt:'Übertrage die Vorlage genau ins leere Feld.', goal:roof},
    {title:'Mit dem Zirkel', prompt:'Zähle vom Mittelpunkt bis zum Rand. Der erste Kreis hat einen Radius von ' + span + ' Kästchen.', goal:rings},
    {title:'Spiegelbild', prompt:'Spiegle die blaue Figur an der gestrichelten Linie nach rechts.', fixed:half, axis:true,
      goal:half.map(s => s.kind==='line' ? line(mirror(s.a),mirror(s.b)) : circle(mirror(s.a),s.r))},
    {title:'Muster fortsetzen', prompt:'Wiederhole das blaue Muster bis zum rechten Rand.', fixed:[...wave(0),...wave(2)],
      goal:[...wave(4),...wave(6)]},
    {title:'Das Seilrad', prompt:'Kombiniere Zirkel und Lineal. Zeichne jeden Strich von Endpunkt zu Endpunkt.', goal:motif}
  ].map((t,i)=>({...t,fixed:t.fixed ?? [],type:'geometry',station:'geometry',text:[level,seed,i].join('-')}));
}

const coords = ([x,y]) => [20+x*40,20+y*40];
function draw(shape, color) {
  const [x,y] = coords(shape.a);
  const style = `stroke="${color}" stroke-width="4.5" stroke-linecap="round" fill="none"`;
  if (shape.kind === 'circle') {
    return `<circle cx="${x}" cy="${y}" r="${shape.r*40}" ${style}/><circle cx="${x}" cy="${y}" r="5" fill="${color}"/>`;
  }
  const [u,v] = coords(shape.b);
  return `<path d="M${x} ${y}L${u} ${v}" ${style}/><g fill="${color}"><circle cx="${x}" cy="${y}" r="5"/><circle cx="${u}" cy="${v}" r="5"/></g>`;
}

const nodes = Array.from({length:63},(_,i)=>[i%9,Math.floor(i/9)]);
const grid = nodes.map(p=>{
  const [x,y] = coords(p);
  return `<circle cx="${x}" cy="${y}" r="2.5" fill="#9aabc0"/>`;
}).join('');
export function diagram(task, shapes, extras=[]) {
  return `<svg class="grid-art" viewBox="0 0 360 280" aria-hidden="true">
    ${grid}${task.axis ? '<path d="M180 6V274" stroke="#657490" stroke-dasharray="6 6" stroke-width="2"/>' : ''}
    ${task.fixed.map(s=>draw(s,'#506de6')).join('')}
    ${shapes.map(s=>draw(s,extras.includes(s) ? '#df5434' : '#00806e')).join('')}</svg>`;
}

export function drawingBoard(task) {
  const buttons = nodes.map(([x,y],i)=>`<button type="button" data-node="${i}"
    aria-label="Spalte ${x+1}, Zeile ${y+1}" tabindex="${i ? -1 : 0}"></button>`).join('');
  return `<div class="atelier">
    <h2 id="prompt" tabindex="-1">${task.title}</h2><p>${task.prompt}</p>
    <div class="drawing-area">
      ${task.fixed.length ? '' : `<div class="example"><strong>Vorlage</strong>${diagram(task,task.goal)}</div>`}
      <div class="workspace"><div class="instruments">
        <button type="button" data-tool="line" aria-pressed="true">╱ Lineal</button>
        <button type="button" data-tool="circle" aria-pressed="false">◯ Zirkel</button>
        <button type="button" id="undo-line">↶ Zurück</button></div>
        <div class="geo-board"><div id="strokes"></div><div class="geo-nodes">${buttons}</div></div>
        <p id="geo-note" role="status"></p>
      </div>
    </div></div>`;
}

export function setupBoard(root, task) {
  const shapes = [];
  let start = null, tool = task.goal[0].kind;
  const note = root.querySelector('#geo-note');
  const buttons = [...root.querySelectorAll('[data-node]')];
  const undo = root.querySelector('#undo-line');
  function update(message='', extras=[]) {
    root.querySelector('#strokes').innerHTML = diagram(task,shapes,extras);
    buttons.forEach((b,i)=>b.classList.toggle('origin',nodes[i]===start));
    root.querySelectorAll('[data-tool]').forEach(b=>b.setAttribute('aria-pressed', String(b.dataset.tool===tool)));
    undo.disabled = !start && !shapes.length;
    root.querySelector('#check').disabled = !!start || !shapes.length;
    note.textContent = message || (tool === 'line' ? (start ? 'Tippe auf den Endpunkt.' : 'Tippe auf Anfang und Ende einer Linie.') :
      (start ? 'Tippe auf einen Punkt am Kreisrand.' : 'Tippe auf die Mitte und dann auf den Kreisrand.'));
  }
  function select(point) {
    if (!start || same(start,point)) {
      start = start ? null : point;
      return update();
    }
    const [x,y] = start;
    const radius = Math.hypot(point[0]-x, point[1]-y);
    if (tool === 'circle' && radius > Math.min(x,8-x,y,6-y)) return update('Dieser Kreis geht über den Rand. Wähle einen näheren Punkt.');
    const shape = tool === 'circle' ? circle(start,radius) : line(start,point);
    start = null;
    if ([...shapes,...task.fixed].some(s=>matches(s,shape))) return update('Schon eingezeichnet.');
    shapes.push(shape);
    update();
  }
  buttons.forEach((b,i)=>{
    b.onclick = ()=>select(nodes[i]);
    b.onfocus = ()=>buttons.forEach(k=>k.tabIndex = k===b ? 0 : -1);
    b.onkeydown = e=>{
      const delta = {ArrowRight:1,ArrowLeft:-1,ArrowUp:-9,ArrowDown:9}[e.key];
      if (delta) {
        e.preventDefault();
        buttons[i+delta]?.focus();
      }
    };
  });
  undo.onclick = ()=>{ if (start) start=null; else shapes.pop(); update(); };
  root.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{tool=b.dataset.tool; start=null; update();});
  update();
  return () => {
    const {correct,extras,missing} = checkDrawing(task,shapes);
    if (correct) return '';
    if (extras.length) {
      update('Orange Teile passen noch nicht. Mit «Zurück» kannst du sie ändern.',extras);
      return 'Prüfe die orange markierten Teile.';
    }
    return missing.length === 1 ? 'Es fehlt noch ein Teil.' : 'Es fehlen noch ' + missing.length + ' Teile.';
  };
}
