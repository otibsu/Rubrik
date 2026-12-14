import assert from 'node:assert/strict';
import { lessons } from '../js/lessons.js';
import { target } from '../js/learning.js';
import {
  SOLVED,
  BLANK,
  move,
  apply,
  paint,
  parse,
  palette,
  FACES,
  slots,
  Timeline,
  reverse,
  solved,
} from '../js/cube-engine.js';
import { validate } from '../js/cube-validator.js';
import { scramble, seeded } from '../js/scramble.js';
import { initial, validateBackup } from '../js/storage.js';
import { chart, adjusted, average, best } from '../js/records.js';
import { net, fmtTime } from '../js/ui.js';
import { classify, hsv, scanner } from '../js/camera-scanner.js';
import { solve } from '../js/cube-solver.js';
import { bindControls } from '../js/cube-controls.js';
import { Sequencer } from '../js/cube-animation.js';
import { CubeView } from '../js/cube-renderer.js';
import * as T from '../vendor/three.js';
const rng = seeded('periksa');
let previous;
assert.equal(lessons.length, 16);
for (const [i, l] of lessons.entries()) {
  let s = apply(SOLVED, l.setup);
  if ([4, 5, 6, 7, 8, 9, 13, 14, 15].includes(i))
    assert.equal(s, i === 5 ? move(previous, 'z2') : previous);
  const moves = parse(l.alg);
  for (const m of moves) {
    assert.equal(target(s, l.goal), false, l.title);
    s = move(s, m);
  }
  assert.equal(target(s, l.goal), true, l.title);
  previous = s;
}
console.log('PASS | All 16 lesson targets and prerequisites');
const samples = [...FACES].map((f) => [
  f,
  palette[f]
    .slice(1)
    .match(/../g)
    .map((x) => parseInt(x, 16)),
]);
for (const [f, rgb] of samples) {
  for (const k of [1, 0.85, 0.65, 0.5]) assert.equal(classify(rgb.map((x) => Math.round(x * k))), f);
  assert.equal(classify(rgb, { [f]: hsv(rgb) }), f);
}
for (let i = 0; i < 80; i++) {
  const { state, moves } = scramble(i % 4, rng);
  assert.equal(apply(state, reverse(moves)), SOLVED);
  assert.ok(moves.every((m, j) => j === 0 || m[0] !== moves[j - 1][0]));
  let manual = BLANK;
  for (const slot of slots) manual = paint(manual, slot.i, state[slot.i]);
  assert.equal(state, manual);
  assert.ok(validate(manual).ok);
  const html = net(manual);
  const measured = [...html.matchAll(/data-idx="(\d+)"[^>]+--tile:(#[0-9a-f]+)/g)];
  assert.equal(measured.length, 54);
  for (const [, index, hex] of measured) assert.equal(hex, palette[state[index]]);
}
await assert.rejects(() => solve(BLANK));
assert.equal(solved(apply(apply(SOLVED, "R U R' U'"), await solve(apply(SOLVED, "R U R' U'")))), true);
assert.throws(() => parse('R3 !'));
console.log('PASS | 80 editor nets, input validation, 24 synthetic HSV samples and calibration');
const record = (ms, penalty = 'ok') => ({ at: 1, mode: 'fisik', ms, penalty, help: false, moves: 0 });
const r = Array.from({ length: 12 }, (_, i) => record((i + 1) * 1000));
assert.equal(average(r, 5), 10000);
assert.equal(average(r, 12), 6500);
assert.equal(average(r.slice(0, 3), 5), null);
assert.equal(average([...r, record(4, 'DNF')], 5), 11000);
assert.equal(average([...r, record(4, 'DNF'), record(5, 'DNF')], 5), Infinity);
assert.equal(adjusted(record(5400, '+2')), 7400);
assert.equal(best(r), 1000);
assert.ok(chart(r).includes('polyline'));
assert.equal(fmtTime(60342), '01:00.342');
const timeline = new Timeline(SOLVED, parse("B U M E S x' r"));
timeline.undo();
const obj = initial();
obj.saved = {
  ...timeline.snapshot(),
  turns: 7,
  active: true,
  finished: false,
  help: false,
  elapsed: 1100,
  scramble: [],
};
obj.runs = r;
obj.games = 12;
obj.lessons = [0, 3];
obj.editor = BLANK;
const fresh = validateBackup(JSON.parse(JSON.stringify(obj)));
assert.equal(
  new Timeline(fresh.saved.start, fresh.saved.moves, fresh.saved.cursor).state,
  timeline.state,
);
assert.throws(() => validateBackup({ ...obj, settings: {} }));
assert.throws(() => validateBackup({ ...obj, editor: 'broken' }));
assert.throws(() => validateBackup({ ...obj, saved: { ...obj.saved, moves: ['bad turn'] } }));
console.log('PASS | PB, Ao5, Ao12, +2, DNF, chart and saved state round-trip');
// Device-independent input events. No browser, camera, or GPU is required.
const handlers = {},
  turns = [],
  fake = {
    setPointerCapture() {},
    classList: { add() {}, remove() {} },
    addEventListener: (e, h) => (handlers[e] = h),
  };
let orb = 0,
  zoom = 1;
const v = {
  mode: 'play',
  pick: () => slots[20],
  direction: (p, a) => [a[0], -a[1]],
  touch() {},
  onTurn: (m) => turns.push(m),
  zoom: (k) => (zoom *= k),
  orbit: () => orb++,
};
bindControls(fake, v);
const dispatch = (type, id, x, y) =>
  handlers['pointer' + type]({
    button: 0,
    pointerId: id,
    clientX: x,
    clientY: y,
    pointerType: 'touch',
    type: 'pointer' + type,
  });
dispatch('down', 1, 20, 20);
dispatch('move', 1, 20, 18);
dispatch('down', 2, 60, 20);
dispatch('move', 2, 88, 21);
dispatch('up', 2, 88, 21);
dispatch('move', 1, 20, 75);
dispatch('up', 1, 20, 75);
assert.equal(turns.length, 0);
assert.ok(zoom > 1 && orb > 0);
dispatch('down', 3, 30, 50);
dispatch('move', 3, 30, 20);
dispatch('move', 3, 30, 5);
dispatch('up', 3, 30, 5);
assert.deepEqual(turns, ['R']);
const q = new Sequencer({ cancel() {} });
const order = [];
const pause = () => new Promise((resolve) => setTimeout(resolve, 3));
q.queue(async (valid) => {
  await pause();
  if (valid()) order.push(0);
});
q.cancel();
for (let i = 1; i <= 25; i++)
  q.queue(async (valid) => {
    if (valid()) order.push(i);
  });
await pause();
assert.deepEqual(
  order,
  Array.from({ length: 25 }, (_, i) => i + 1),
);
console.log('PASS | Synthetic touch, pinch and single-turn gestures, queue ordering and cancellation');
const nodes = {};
globalThis.document = {
  hidden: false,
  addEventListener() {},
  querySelector(s) {
    return (nodes[s] ??= { textContent: '', innerHTML: '' });
  },
  createElement() {
    return {
      ...fake,
      setAttribute() {},
      getContext: (type) =>
        type === 'webgl2'
          ? null
          : { fillRect() {}, createLinearGradient: () => ({ addColorStop() {} }) },
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 500, height: 500 }),
    };
  },
};
globalThis.ResizeObserver = class {
  disconnect() {}
  observe() {}
};
globalThis.requestAnimationFrame = () => 1;
globalThis.cancelAnimationFrame = () => {};
globalThis.devicePixelRatio = 1;
const view = new CubeView();
view.mount({ clientWidth: 500, clientHeight: 500, replaceChildren() {} }, 'play', {});
assert.equal(view.blocks.size, 26);
assert.equal(view.tiles.length, 54);
for (const m of parse("R U2 F' D M E S x y' z Rw Lw2 Bw")) {
  const span = view.spin(m, 100);
  const { axis, angle } = view.anim;
  view.pivot.rotation['xyz'[axis]] = angle;
  view.scene.updateMatrixWorld(true);
  const arr = Array(54);
  for (const [i, tile] of view.tiles.entries()) {
    const normal = new T.Vector3(0, 0, 1).transformDirection(tile.matrixWorld).round();
    const point = tile.parent.getWorldPosition(new T.Vector3()).round();
    const dest = slots.find(
      (s) => s.p.join() === point.toArray().join() && s.n.join() === normal.toArray().join(),
    );
    assert.ok(dest);
    arr[dest.i] = SOLVED[i];
  }
  assert.equal(arr.join(''), move(SOLVED, m), m);
  view.cancel();
  await span;
  assert.equal(view.pivot.children.length, 0);
}
view.scene.updateMatrixWorld(true);
for (const i of [4, 13, 22]) {
  const p = view.tiles[i].getWorldPosition(new T.Vector3());
  const [x, y] = view.project(p);
  assert.equal(view.pick(x, y)?.i, i);
}
view.dispose();
console.log(
  'PASS | Three.js scene 26 cubies, 54 normals and 13 turns vs logic, 3 face raycasts (no GPU)',
);
Object.defineProperty(navigator, 'mediaDevices', {
  configurable: true,
  value: {
    getUserMedia: async () => {
      throw Object.assign(Error(), { name: 'NotAllowedError' });
    },
  },
});
const camera = scanner({ live: () => true }, {});
await camera.action('enable');
assert.match(nodes['#feedback'].textContent, /ditolak/);
assert.match(nodes['#scanner'].innerHTML, /Isi manual/);
console.log('PASS | Mocked camera permission denial offers manual input');
