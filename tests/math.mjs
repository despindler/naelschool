import assert from 'node:assert/strict';
import {train, size, variants, round, pairFits, normalise} from '../site/assets/math/tasks.js';
import {geometryRound, matches, checkDrawing} from '../site/assets/math/geometry.js';

for (const value of ['0,1250',' 00.125 ','.125']) assert.equal(normalise(value),'0.125');
for (const value of ['',' ','.','1..2','3,5.2','*','3e2','-1','Infinity']) assert.equal(normalise(value),null);
assert.equal(normalise('100.00'),'100');
assert.equal(normalise('0.0'),'0');

// Independently calculate the displayed expressions, including all intermediate questions.
function evaluate(text) {
  const tokens = text.split(' ');
  let value = Number(tokens[0]);
  for (let i = 1; i < tokens.length; i+=2) {
    const b = Number(tokens[i+1]);
    switch (tokens[i]) {
      case '+': value += b; break;
      case '−': value -= b; break;
      case '·': value *= b; break;
      case ':': value /= b; break;
      default: assert.fail(text);
    }
  }
  assert.ok(Number.isFinite(value));
  return value;
}

function verify(task) {
  const actual = evaluate(task.text);
  assert.equal(normalise(task.answer),task.answer);
  if (task.type === 'estimate') {
    assert.equal(new Set(task.choices).size,3);
    assert.ok(task.choices.includes(task.answer));
    for (const choice of task.choices.filter(c => c !== task.answer)) {
      assert.ok(Math.abs(actual - choice) > Math.abs(actual - task.answer),task.text);
    }
  } else {
    assert.ok(Math.abs(actual-Number(task.answer)) < 1e-9,task.text);
  }
  if (task.part) assert.ok(Math.abs(evaluate(task.part.label)-Number(task.part.answer)) < 1e-9,task.text);
  if (task.type === 'point') {
    assert.equal(task.digits,task.answer.replace('.', ''));
    assert.ok(task.answer.indexOf('.') >= 1);
  }
  if (task.type === 'group') {
    assert.equal(pairFits(task,[0,0]),false);
    const pairs = [];
    task.terms.forEach((a,i) => task.terms.forEach((b,j) => {
      if (i >= j) return;
      const works = Math.abs(evaluate(a + task.op + b) - task.target) < 1e-9;
      assert.equal(pairFits(task,[i,j]),works);
      assert.equal(pairFits(task,[j,i]),works);
      pairs.push(works);
    }));
    assert.ok(pairs.some(Boolean) && pairs.includes(false));
  }
}

const distinct = new Set();
for (const level of [0,1,2]) {
  const regular = new Set();
  const mixed = new Set();
  for (const id of [...train, 'mix']) {
    const count = id === 'mix' ? variants * 6 : variants;
    for (let seed = 0; seed < count; seed++) {
      for (const task of round(id,seed,level)) {
        verify(task);
        if (id === 'mix' || level === 2) assert.ok(!task.part);
        if (id === 'mix' && seed >= size(task.station)*variants) continue;
        (id === 'mix' ? mixed : regular).add(task.station + ':' + task.text);
        distinct.add(task.text);
      }
    }
  }
  assert.deepEqual(mixed,regular);
}
assert.equal(distinct.size, 3*variants*train.reduce((n,id)=>n+size(id),0));
console.log(distinct.size + ' distinct equations');
for (const id of [...train,'mix']) {
  assert.notDeepEqual(round(id,0),round(id,1));
  for (let seed=0; seed < 60; seed++) {
    const tasks = round(id,seed);
    assert.equal(tasks.length,size(id));
    if (id === 'mix') {
      assert.deepEqual(tasks.map(t => t.station),train);
      assert.ok(tasks.every(t => !t.part));
    }
    tasks.forEach(verify);
  }
}
assert.deepEqual(round('tricks',0).map(t => Number(t.text.split(' ')[0])),[5,9,50,99,500,999]);
assert.equal(round('tens',0)[0].answer,'74.4');
assert.ok(round('tens',0).some(t => t.text.includes(' : ') && Number(t.answer) < 1));
for (const level of [0,1,2,3,4]) {
  for (const id of [...train,'mix']) {
    const long = new Set();
    for (const seed of [...Array.from({length:220},(_,i)=>i+32),960,10000,5000001]) {
      const tasks = round(id,seed,level);
      for (const task of tasks) {
        verify(task);
        if (level>=2 || id==='mix') assert.ok(!task.part);
        long.add(task.text);
      }
    }
    assert.ok(long.size>100,id);
  }
  for (let seed=0; seed<18;seed++) {
    const tasks = geometryRound(level,seed);
    assert.equal(tasks.length,5);
    for (const t of tasks) {
      const reversed = t.goal.map(s=>s.kind==='line'?{...s,a:s.b,b:s.a}:s);
      assert.ok(checkDrawing(t,reversed).correct);
      assert.equal(checkDrawing(t,t.goal.slice(1)).correct,false);
      assert.equal(checkDrawing(t,[...t.goal,{kind:'line',a:[0,0],b:[8,6]}]).correct,false);
      const seen = [...t.fixed];
      for(const s of t.goal) {
        assert.ok(!seen.some(v=>matches(v,s)),t.text);
        seen.push(s);
        const [x,y]=s.a;
        const r=s.r??0;
        assert.ok(x>=r && x<=8-r && y>=r && y<=6-r,t.text);
        if(s.b)assert.ok(s.b[0]>=0 && s.b[0]<=8 && s.b[1]>=0 && s.b[1]<=6);
      }
    }
  }
}
const split = geometryRound(0,0)[0];
const base = split.goal[2];
const middle = [3,4];
assert.ok(checkDrawing(split,[...split.goal.slice(0,2),{...base,b:middle},{...base,a:middle}]).correct);
console.log('Extended maths streams, answers, estimates and interactive geometry OK');
