import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { advice, localRound, prepareRound } from '../site/assets/practice.js';
import { roomList, solution, sketchPosition } from '../site/assets/rules.js';

const catalog = JSON.parse(execFileSync('php', ['-r',
  'require "site/practice.php"; echo json_encode(practiceCatalog());'],
  { cwd:fileURLToPath(new URL('..', import.meta.url)) }));
for (const task of Object.values(catalog)) {
  assert(task.options.includes(task.item));
  const goal = roomList(task).find(r => r.floor === task.floor && r.room === task.room);
  assert.equal(goal.anchor, task.anchor);
  assert(goal.spots.includes(solution(task).place));
}
const recent = [[],['place'],['item','place']];
assert.equal(advice(recent).focus, 'place');
assert.equal(advice(recent).guided, true);
assert.equal(advice([[]]).focus, 'mix');
for (const focus of ['room','floor','place','item','mix']) {
  for (const seed of [1,2,3,4,99]) {
    const round = localRound(catalog,focus,seed);
    assert.equal(new Set(round.map(t => t.id)).size,5);
    if (focus !== 'mix') {
      for (const field of ['room','floor','item','place','anchor']) {
        assert.equal(round[0][field] === round[1][field], field !== focus, focus + ' versus ' + field);
      }
    }
    const guided = prepareRound(round,seed,true);
    assert.deepEqual(guided.map(t => t.options.length),[2,2,2,4,4]);
    assert(guided.every(t => t.options.includes(t.item)));
    assert(round.every(t => t.options.length === 4));
  }
}
assert.equal(sketchPosition('table',.5,.2),'on');
assert.equal(sketchPosition('table',.5,.8),'under');
assert.equal(sketchPosition('pair',.5,.6),'between');
assert.equal(sketchPosition('lit',.87,.5),'right');
assert.equal(sketchPosition('armoire',.5,.5),null);
assert.equal(sketchPosition('armoire',-.1,.2),null);
console.log('Adaptive contrasts, valid placements and sketch geometry OK');
