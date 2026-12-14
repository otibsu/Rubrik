import { FACES, apply, SOLVED } from './cube-engine.js';
export const levels = ['Pemula', 'Mudah', 'Menengah', 'Sulit', 'Ahli'];
export function scramble(level = 2, random = Math.random) {
  const [lo, hi] = [
    [3, 5],
    [6, 10],
    [11, 15],
    [16, 25],
  ][level];
  const n = lo + Math.floor(random() * (hi - lo + 1));
  const moves = [];
  let last = -1;
  while (moves.length < n) {
    const f = Math.floor(random() * 6);
    if (last % 3 === f % 3) continue;
    moves.push(FACES[f] + ['', "'", '2'][Math.floor(random() * 3)]);
    last = f;
  }
  return { moves, state: apply(SOLVED, moves) };
}
export function seeded(text) {
  let v = [...text].reduce((n, s) => Math.imul(n ^ s.charCodeAt(0), 16777619) >>> 0, 2166136261);
  return () => (v = (Math.imul(v, 1664525) + 1013904223) >>> 0) / 4294967296;
}
