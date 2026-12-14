import assert from 'node:assert/strict';
import { BLANK, SOLVED, FACES, paint, fromDrag, parse, apply } from '../js/cube-engine.js';
import { order, topColor, firstOpen, missing, updateStep } from '../js/face-steps.js';
import { cue, choices, moveHint, progressOf } from '../js/simple.js';
import { lessons } from '../js/lessons.js';
import { initial, validateBackup } from '../js/storage.js';
import { localVoice, readStep, stopReading } from '../js/voice.js';
import { scramble, seeded } from '../js/scramble.js';

const vectors = { atas: [0, 1, 0], bawah: [0, -1, 0], kiri: [-1, 0, 0], kanan: [1, 0, 0] };
const start = { R: [1, 0, 1], L: [-1, 0, 1], U: [0, 1, 1], D: [0, -1, 1] };
for (const side of FACES) {
  for (const suffix of ['', "'", '2']) {
    const turn = side + suffix;
    const render = choices(turn);
    assert.equal(render.match(/data-act="answer"/g).length, 2);
    assert.ok(render.includes('data-move="' + turn + '"'));
    assert.ok(!moveHint(turn, SOLVED).includes('undefined'));
    if (suffix === '2') assert.match(cue(turn).text, /setengah/);
    else if (start[side]) assert.equal(fromDrag(start[side], [0, 0, 1], vectors[cue(turn).dir]), turn);
    else assert.ok(cue(turn).text.includes(suffix ? 'berlawanan' : 'searah'));
  }
}
for (const lesson of lessons) {
  const moves = parse(lesson.alg);
  for (const sign of ['', "'"]) {
    const history = [];
    for (const [i, m] of moves.entries()) {
      assert.equal(progressOf(moves, history).next, m);
      if (m.endsWith('2')) {
        const q = m[0] + sign;
        history.push(q);
        const mid = progressOf(moves, history);
        assert.equal(mid.index, i);
        assert.ok(mid.partial);
        assert.equal(mid.next, q);
        history.push(q);
      } else history.push(m);
    }
    assert.equal(progressOf(moves, history).index, moves.length);
    assert.equal(apply(SOLVED, history), apply(SOLVED, moves));
  }
}
assert.equal(progressOf(['U2'], ['U', "U'"]).aligned, false);
console.log('PASS | 18 arah dan pilihan, 16 bab dengan setengah putaran lewat dua geseran');
assert.equal(order, 'FRBLUD');
assert.equal([...order].map(topColor).join(''), 'UUUUBF');
const rng = seeded('per-sisi');
const fragments = {};
const $ = (id) => (fragments[id] ??= {});
for (let j = 0; j < 50; j++) {
  const sample = scramble(3, rng).state;
  let state = BLANK;
  for (const f of order) {
    assert.equal(firstOpen(state), f);
    assert.equal(missing(state, f), 8);
    updateStep($, state, f, f, []);
    assert.equal(fragments['#enlarged'].innerHTML.match(/data-act="paint"/g).length, 9);
    assert.equal(fragments['#enlarged'].innerHTML.match(/disabled/g).length, 1);
    assert.ok(fragments['#faceButtons'].innerHTML.includes('nextFace'));
    const i = 9 * FACES.indexOf(f);
    for (let k = 0; k < 9; k++) state = paint(state, i + k, sample[i + k]);
    assert.equal(missing(state, f), 0);
  }
  assert.equal(state, sample);
  assert.equal(firstOpen(state), undefined);
  assert.equal(firstOpen(paint(state, 18, '.'), 'D'), 'F');
  updateStep($, state, 'D', 'U', []);
  assert.ok(fragments['#faceButtons'].innerHTML.includes('id="solve"'));
}
console.log('PASS | 50 acakan disalin dari enam sisi, kunci pusat, urutan, koreksi dan tombol solusi');
const old = initial();
assert.equal(old.settings.level, 0);
assert.equal(old.settings.theme, 'light');
old.lessons = [0, 1, 4];
old.settings.level = 1;
old.settings.theme = 'dark';
old.editor = BLANK;
assert.deepEqual(validateBackup(JSON.parse(JSON.stringify(old))), old);
const local = { localService: true, lang: 'id-ID' };
const synth = {
  getVoices: () => [
    { lang: 'id-ID', localService: false },
    { lang: 'en-GB', localService: true },
    local,
  ],
};
assert.equal(localVoice(synth), local);
assert.equal(localVoice({ getVoices: () => [] }), undefined);
assert.equal(
  localVoice({
    getVoices: () => {
      throw Error();
    },
  }),
  null,
);
let line,
  stopped = false;
globalThis.SpeechSynthesisUtterance = class {
  constructor(text) {
    this.text = text;
  }
};
globalThis.window = {
  SpeechSynthesisUtterance,
  speechSynthesis: {
    ...synth,
    speak: (x) => (line = x),
    cancel: () => {
      stopped = true;
    },
  },
};
readStep(cue('R').text, 75, () => assert.fail());
assert.equal(line.voice, local);
assert.equal(line.volume, 0.75);
assert.equal(line.text, 'Geser kolom kanan ke atas.');
stopReading();
assert.ok(stopped);
console.log(
  'PASS | Preferensi lama, tema awal, pemilihan dan pembatalan narasi Indonesia lokal (tiruan)',
);
