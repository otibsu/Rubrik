// Urutan facelet Kociemba. +x ke kanan, +y ke atas, +z ke depan.
// Koordinat dan normal stiker hanya berisi -1, 0, 1.
export const FACES = 'URFDLB';
export const SOLVED = [...FACES].map((f) => f.repeat(9)).join('');
export const BLANK = [...FACES].map((f) => '....' + f + '....').join('');
export const palette = {
  U: '#f5f8ff',
  R: '#ff3045',
  F: '#09cf85',
  D: '#ffda16',
  L: '#ff7617',
  B: '#1670ff',
  '.': '#69768c',
};
export const names = {
  U: 'putih',
  R: 'merah',
  F: 'hijau',
  D: 'kuning',
  L: 'oranye',
  B: 'biru',
  '.': 'kosong',
};
export const labels = {
  U: 'Atas',
  R: 'Kanan',
  F: 'Depan',
  D: 'Bawah',
  L: 'Kiri',
  B: 'Belakang',
  M: 'Tengah vertikal',
  E: 'Tengah horizontal',
  S: 'Tengah melintang',
  x: 'Sumbu X',
  y: 'Sumbu Y',
  z: 'Sumbu Z',
};
export const axes = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];
export const cross = ([x, y, z], [a, b, c]) => [y * c - z * b, z * a - x * c, x * b - y * a];
export const dot = (a, b) => a.reduce((t, n, i) => t + n * b[i], 0);
export const slots = [...SOLVED].map((f, i) => {
  const r = Math.floor((i % 9) / 3) - 1,
    c = (i % 3) - 1;
  const [p, n] = {
    U: [
      [c, 1, r],
      [0, 1, 0],
    ],
    R: [
      [1, -r, -c],
      [1, 0, 0],
    ],
    F: [
      [c, -r, 1],
      [0, 0, 1],
    ],
    D: [
      [c, -1, -r],
      [0, -1, 0],
    ],
    L: [
      [-1, -r, c],
      [-1, 0, 0],
    ],
    B: [
      [-c, -r, -1],
      [0, 0, -1],
    ],
  }[f];
  return { f, p, n, i };
});
// axe, layer (2 for the entire cube), sign of clockwise turn
const planes = {
  R: [0, 1, -1],
  L: [0, -1, 1],
  U: [1, 1, -1],
  D: [1, -1, 1],
  F: [2, 1, -1],
  B: [2, -1, 1],
  M: [0, 0, 1],
  E: [1, 0, 1],
  S: [2, 0, -1],
  x: [0, 2, -1],
  y: [1, 2, -1],
  z: [2, 2, -1],
};
export function parse(input) {
  const s = input.trim().replace(/[’′]/g, "'").replace(/2'/g, '2');
  if (!s) return [];
  const matches = s.match(/(?:[URFDLB]w?|[urfdlbMESxyz])['2]?/g) || [];
  if (matches.join('') !== s.replace(/\s/g, '') || matches.length > 300)
    throw Error("Periksa notasi. Masukkan hingga 300 gerakan, misalnya R U R' U'.");
  return matches.map((m) => (/^[urfdlb]/.test(m) ? m[0].toUpperCase() + 'w' + m.slice(1) : m));
}
export const inverse = (m) => (m.endsWith('2') ? m : m.endsWith("'") ? m.slice(0, -1) : m + "'");
export const reverse = (a) => a.slice().reverse().map(inverse);
export function describe(m) {
  const [axis, layer, direction] = planes[m[0]],
    wide = m.includes('w');
  const turns = direction * (m.endsWith("'") ? -1 : m.endsWith('2') ? 2 : 1);
  return {
    axis,
    layer,
    turns,
    wide,
    contains: (p) => layer === 2 || p[axis] === layer || (wide && p[axis] === 0),
  };
}
const index = new Map(slots.map(({ p, n, i }) => [p + '|' + n, i]));
function rotate(v, axis, turns) {
  const q = v.slice(),
    a = (axis + 1) % 3,
    b = (axis + 2) % 3;
  for (let i = 0; i < (turns + 4) % 4; i++) [q[a], q[b]] = [-q[b], q[a]];
  return q;
}
const perms = new Map();
export function move(state, m) {
  if (!perms.has(m)) {
    const { axis, turns, contains } = describe(m);
    const dest = [];
    for (const { p, n, i } of slots)
      dest[contains(p) ? index.get(rotate(p, axis, turns) + '|' + rotate(n, axis, turns)) : i] = i;
    perms.set(m, dest);
  }
  const perm = perms.get(m);
  let next = '';
  for (let i = 0; i < 54; i++) next += state[perm[i]];
  return next;
}
export const apply = (s, a) => (typeof a === 'string' ? parse(a) : a).reduce(move, s);
export const centers = (s) => Array.from({ length: 6 }, (_, i) => s[i * 9 + 4]).join('');
export const solved = (s) =>
  s.length === 54 &&
  !s.includes('.') &&
  new Set(centers(s)).size === 6 &&
  [...s].every((f, i) => f === s[i - (i % 9) + 4]);
export const paint = (s, i, f) => (i % 9 === 4 ? s : s.slice(0, i) + f + s.slice(i + 1));
export class Timeline {
  constructor(start = SOLVED, moves = [], cursor = moves.length) {
    this.start = start;
    this.moves = moves.slice();
    this.cursor = cursor;
    this.state = apply(start, moves.slice(0, cursor));
  }
  push(m) {
    this.moves.splice(this.cursor);
    this.moves.push(m);
    this.cursor++;
    this.state = move(this.state, m);
  }
  undo() {
    if (this.cursor) this.state = move(this.state, inverse(this.moves[--this.cursor]));
  }
  redo() {
    if (this.cursor < this.moves.length) this.state = move(this.state, this.moves[this.cursor++]);
  }
  snapshot() {
    return { start: this.start, moves: this.moves, cursor: this.cursor };
  }
}
export function instruction(m) {
  const side = labels[m[0]].toLowerCase(),
    ref = { M: 'kiri', E: 'bawah', S: 'depan', x: 'kanan', y: 'atas', z: 'depan' }[m[0]] || side;
  const what = 'xyz'.includes(m[0])
    ? 'seluruh kubus'
    : m.includes('w')
      ? 'dua lapisan ' + side
      : 'lapisan ' + side;
  return (
    'Putar ' +
    what +
    ' ' +
    (m.endsWith('2')
      ? '180°'
      : '90° ' + (m.endsWith("'") ? 'berlawanan dengan' : 'searah') + ' jarum jam') +
    ', dilihat dari sisi ' +
    ref +
    '.'
  );
}
export const outerMoves = [...FACES].flatMap((f) => [f, f + "'", f + '2']);
export function fromDrag(p, n, tangent) {
  const v = cross(n, tangent),
    axis = v.findIndex((a) => a !== 0);
  const f = Object.keys(planes).find((k) => planes[k][0] === axis && planes[k][1] === p[axis]);
  return f + (planes[f][2] === v[axis] ? '' : "'");
}
