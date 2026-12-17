import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { roomList, roundSize, solution, mistakes, labels } from '../site/assets/rules.js';

const read = file => readFileSync(new URL('../site/' + file, import.meta.url), 'utf8');
const tasks = JSON.parse(read('lessons/tasks.json'));
const art = read('assets/furniture.svg');

assert.equal(tasks.length % roundSize, 0);
for (const task of tasks) {
  const rooms = roomList(task);
  assert.equal(rooms.length, 10);
  const target = rooms.find(room => room.floor === task.floor && room.room === task.room);
  assert.equal(target.anchor, task.anchor);
  assert.ok(rooms.filter(room => room.anchor === task.anchor).length >= 2);
  assert.ok(target.spots.includes(solution(task).place));
  assert.equal(new Set(task.options).size, 4);
  assert.ok(task.options.includes(task.item));
  for (const name of [...task.options, ...rooms.map(r => r.anchor)]) {
    assert.ok(labels[name]);
    if (name !== 'pair') assert.ok(art.includes('id="' + name + '"'));
  }
  assert.deepEqual(mistakes(task, solution(task)), []);
}
const first = tasks[0];
const left = {...solution(first), place:'left'};
assert.deepEqual(mistakes(first, left), []);
assert.deepEqual(mistakes(first, {...left, floor:1, room:'right'}), ['floor','room']);
assert.deepEqual(mistakes(first, {...left, item:'plante'}), ['item']);
for (const [index, place] of [[1,'left'], [2,'right'], [5,'under'], [6,'on'], [7,'left']]) {
  assert.deepEqual(mistakes(tasks[index], {...solution(tasks[index]), place}), ['place']);
}
console.log('Reachable solutions, placement rules and furniture OK');
