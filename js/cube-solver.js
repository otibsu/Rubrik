import { SOLVED, outerMoves, move, apply, reverse, parse, solved } from './cube-engine.js';
import { validate } from './cube-validator.js';
let worker,
  serial = 0;
const pending = new Map();
function stop() {
  worker?.terminate();
  worker = null;
  for (const { reject, t } of pending.values()) {
    clearTimeout(t);
    reject(Error('Solver terhenti. Coba kembali.'));
  }
  pending.clear();
}
function ask(job, state) {
  return new Promise((resolve, reject) => {
    if (!worker) {
      worker = new Worker(new URL('./solver-worker.js', import.meta.url));
      worker.onerror = stop;
      worker.onmessage = ({ data: { id, error, result } }) => {
        const request = pending.get(id);
        if (!request) return;
        pending.delete(id);
        clearTimeout(request.t);
        if (error) request.reject(Error('Perhitungan gagal. Periksa warna lalu coba lagi.'));
        else request.resolve(result);
      };
    }
    const id = ++serial;
    pending.set(id, { resolve, reject, t: setTimeout(stop, 120000) });
    worker.postMessage({ id, job, state });
  });
}
// Exhaustive bidirectional search up to 4 turns avoids unnecessarily long solutions for novice cases.
function nearby(s) {
  const seen = new Map([[s, []]]);
  for (const a of outerMoves) {
    const first = move(s, a);
    seen.set(first, [a]);
    for (const b of outerMoves)
      if (b[0] !== a[0]) {
        const second = move(first, b);
        if (!seen.has(second)) seen.set(second, [a, b]);
      }
  }
  return seen;
}
const ends = nearby(SOLVED);
export function shortSolve(s) {
  let shortest;
  for (const [k, v] of nearby(s))
    if (ends.has(k)) {
      const path = v.concat(reverse(ends.get(k)));
      if (!shortest || path.length < shortest.length) shortest = path;
    }
  return shortest;
}
export async function solve(s) {
  const check = validate(s);
  if (!check.ok) throw Error(check.message);
  const moves = shortSolve(check.normalized) ?? parse(await ask('solve', check.normalized));
  if (!solved(apply(s, moves))) throw Error('Solusi gagal diperiksa. Coba masukkan ulang warna.');
  return moves;
}
export function warmup() {
  ask('init').catch(() => {});
}
export async function randomState() {
  const { state, scramble } = await ask('random');
  const moves = parse(scramble);
  if (!validate(state).ok || apply(SOLVED, moves) !== state)
    throw Error('Gagal membuat acakan. Coba lagi.');
  return { state, moves };
}
