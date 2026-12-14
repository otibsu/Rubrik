// Run with Node 22+. The same classic worker script and unchanged vendor code run in an isolated VM.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import {
  apply,
  SOLVED,
  parse,
  move,
  solved,
  reverse,
  Timeline,
  inverse,
  paint,
  BLANK,
  fromDrag,
} from '../js/cube-engine.js';
import { validate, corners, edges } from '../js/cube-validator.js';
import { shortSolve } from '../js/cube-solver.js';
import { scramble, seeded } from '../js/scramble.js';
let response;
const ctx = vm.createContext({ console, postMessage: (m) => (response = m) });
const run = (f) =>
  vm.runInContext(readFileSync(new URL('../js/' + f, import.meta.url), 'utf8'), ctx, { filename: f });
ctx.self = ctx;
ctx.importScripts = (...files) => files.forEach(run);
run('solver-worker.js');
const { Cube } = ctx;
const all = parse('U R F D L B M E S x y z Rw Lw Fw Bw Uw Dw');
for (const m of all) {
  assert.equal(apply(SOLVED, [m, m, m, m]), SOLVED);
  assert.equal(apply(SOLVED, [m, inverse(m)]), SOLVED);
  assert.equal(apply(SOLVED, [m + '2', m + '2']), SOLVED);
  assert.equal(
    move(SOLVED, m),
    new Cube().move(m.replace(/(.)w/, (_, a) => a.toLowerCase())).asString(),
    m,
  );
}
assert.equal(fromDrag([1, 1, 1], [0, 0, 1], [1, 0, 0]), "U'");
const rand = seeded('rubikpro-v1');
let t = new Timeline(),
  ref = new Cube();
for (let i = 0; i < 1500; i++) {
  const m = all[Math.floor(rand() * all.length)] + ['', "'", '2'][Math.floor(rand() * 3)];
  t.push(m);
  ref.move(m.replace(/(.)w/, (_, a) => a.toLowerCase()));
  assert.equal(t.state, ref.asString(), m);
  assert.ok(validate(t.state).ok);
}
const final = t.state;
for (let i = 0; i < 1500; i++) t.undo();
assert.equal(t.state, SOLVED);
for (let i = 0; i < 1500; i++) t.redo();
assert.equal(t.state, final);
assert.equal(apply(final, reverse(t.moves)), SOLVED);
t.undo();
t.push('B');
assert.equal(t.moves.length, 1500);
const swap = (ids, s = SOLVED) => {
  let a = [...s];
  ids.forEach((j, i) => (a[j] = s[ids[(i + 1) % ids.length]]));
  return a.join('');
};
const bad = [
  BLANK,
  paint(SOLVED, 2, 'F'),
  swap([4, 22]),
  swap(edges[0]),
  swap(corners[5]),
  swap([8, 9]),
  swap([10, 19]),
  swap([12, 25]),
  SOLVED.slice(1),
  swap([50, 43]),
];
for (const b of bad) assert.equal(validate(b).ok, false, b);
for (let i = 0; i < 25; i++) {
  const { moves, state } = scramble(0, rand);
  if (moves.length <= 4) assert.ok(solved(apply(state, shortSolve(state))));
}
console.log(
  'PASS | 18 bases, 1500 mixed turns vs Cube.js, undo/redo, short paths and ' +
    bad.length +
    ' invalid inputs',
);
const count = Number(process.argv[2] || 100);
console.time('two-phase');
let max = 0,
  sum = 0;
for (let id = 0; id < count; id++) {
  // Only the 54 facelets reach the solver. No scramble or turn history.
  const initial = Cube.random().asString();
  const s = apply(initial, ['', 'z', 'x2', 'y', 'M', 'S2', "E'"][id % 7]);
  const c = validate(s);
  assert.ok(c.ok);
  ctx.onmessage({ data: { id, job: 'solve', state: c.normalized } });
  assert.ok(!response.error, response.error);
  const path = parse(response.result);
  assert.ok(solved(apply(s, path)), id + ' ' + s);
  max = Math.max(path.length, max);
  sum += path.length;
}
ctx.onmessage({ data: { id: count, job: 'random' } });
assert.equal(apply(SOLVED, response.result.scramble), response.result.state);
console.timeEnd('two-phase');
console.log(
  'PASS | ' +
    count +
    '/' +
    count +
    ' random states solved, mean ' +
    sum / count +
    ', max ' +
    max +
    ' moves. Random-state scramble verified.',
);
