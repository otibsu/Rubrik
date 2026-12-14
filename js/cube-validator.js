import { SOLVED, FACES, names, centers, move } from './cube-engine.js';
export const corners = [
  [8, 9, 20],
  [6, 18, 38],
  [0, 36, 47],
  [2, 45, 11],
  [29, 26, 15],
  [27, 44, 24],
  [33, 53, 42],
  [35, 17, 51],
];
export const edges = [
  [5, 10],
  [7, 19],
  [3, 37],
  [1, 46],
  [32, 16],
  [28, 25],
  [30, 43],
  [34, 52],
  [23, 12],
  [21, 41],
  [50, 39],
  [48, 14],
];
const centerIDs = [4, 13, 22, 31, 40, 49];
const rotations = new Set();
function visit(s) {
  if (rotations.has(centers(s))) return;
  rotations.add(centers(s));
  visit(move(s, 'x'));
  visit(move(s, 'y'));
}
visit(SOLVED);
function parity(p) {
  let x = 0;
  p.forEach((v, i) => {
    for (let j = 0; j < i; j++) if (p[j] > v) x ^= 1;
  });
  return x;
}
const fail = (message, indices = []) => ({ ok: false, message, indices });
export function validate(s) {
  if (typeof s !== 'string' || s.length !== 54 || /[^URFDLB.]/.test(s))
    return fail('Data harus memuat 54 bidang warna.');
  const taken = (f) => [...s].flatMap((v, i) => (v === f ? [i] : []));
  if (!rotations.has(centers(s))) return fail('Periksa warna dan urutan keenam pusat kubus.', centerIDs);
  for (const f of FACES) {
    const ids = taken(f);
    if (ids.length > 9)
      return fail('Ada ' + ids.length + ' bidang ' + names[f] + '. Kurangi hingga tersisa 9.', ids);
  }
  const blank = taken('.');
  if (blank.length)
    return fail('Masih ada ' + blank.length + ' bidang kosong. Lengkapi warnanya dahulu.', blank);
  // Normalisasi pusat termasuk setelah gerakan M, E, S, wide, atau rotasi kubus.
  const basis = centers(s),
    normalized = [...s].map((f) => FACES[basis.indexOf(f)]).join('');
  const perms = [];
  for (const pieces of [edges, corners]) {
    const width = pieces[0].length,
      noun = width === 2 ? 'rusuk' : 'sudut';
    const allowed = pieces.map((ids) => ids.map((i) => SOLVED[i]).join(''));
    let sum = 0;
    const perm = [],
      rotated = [];
    for (const ids of pieces) {
      const actual = ids.map((i) => normalized[i]).join('');
      let n = -1,
        k = 0;
      for (; k < width; k++) {
        n = allowed.indexOf(actual.slice(k) + actual.slice(0, k));
        if (n >= 0) break;
      }
      if (n < 0)
        return fail('Kombinasi atau urutan warna ' + noun + ' ini tidak mungkin. Periksa kembali.', ids);
      if (perm.includes(n))
        return fail('Ada dua ' + noun + ' dengan kombinasi warna yang sama.', [
          ...ids,
          ...pieces[perm.indexOf(n)],
        ]);
      perm.push(n);
      sum += k;
      if (k) rotated.push(...ids);
    }
    if (sum % width)
      return fail(
        'Orientasi ' +
          noun +
          ' tidak seimbang. Periksa arah sisi yang dimasukkan dan warna ' +
          noun +
          '.',
        rotated,
      );
    perms.push(perm);
  }
  if (parity(perms[0]) !== parity(perms[1]))
    return fail(
      'Susunan rusuk dan sudut tidak cocok. Periksa sisi yang tertukar atau terbalik.',
      [edges, corners].flatMap((ps, j) => ps.flatMap((ids, i) => (perms[j][i] !== i ? ids : []))),
    );
  return { ok: true, normalized, indices: [], message: 'Susunan valid dan dapat diselesaikan.' };
}
