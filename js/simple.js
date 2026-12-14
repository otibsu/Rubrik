import { FACES, labels, names, palette, instruction } from './cube-engine.js';
import { prefs } from './storage.js';
import { localVoice } from './voice.js';
import { btn, ico } from './ui.js';

// Gerak dilihat dari depan. Untuk bidang depan dan belakang, lihat bidang itu langsung.
const normal = { R: 'atas', L: 'bawah', U: 'kiri', D: 'kanan' };
const opposite = { atas: 'bawah', bawah: 'atas', kiri: 'kanan', kanan: 'kiri' };
const angles = { atas: 0, kanan: 90, bawah: 180, kiri: 270 };
export function cue(m) {
  const f = m[0],
    side = labels[f].toLowerCase();
  if (!FACES.includes(f) || m.includes('w')) return { text: instruction(m), label: m };
  if (m.endsWith('2'))
    return { text: `Putar sisi ${side} setengah putaran.`, label: 'Setengah putaran', ic: 'Repeat' };
  const reverse = m.endsWith("'");
  if (normal[f]) {
    const dir = reverse ? opposite[normal[f]] : normal[f];
    const strip = 'LR'.includes(f) ? 'kolom' : 'baris';
    return { text: `Geser ${strip} ${side} ke ${dir}.`, label: 'Ke ' + dir, dir };
  }
  return {
    text: `Lihat sisi ${side}. Putar ${reverse ? 'berlawanan' : 'searah'} jarum jam.`,
    label: reverse ? 'Ke kiri' : 'Ke kanan',
    ic: reverse ? 'RotateCcw' : 'RotateCw',
  };
}
export function direction(m) {
  const { ic, dir } = cue(m);
  if (!dir) return ico(ic || 'Rotate3d', 25);
  return `<svg width="27" height="27" viewBox="0 0 24 24" style="transform:rotate(${angles[dir]}deg)" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 21V3M4 11l8-8 8 8"/></svg>`;
}
export function moveHint(m, state, showLetter = true) {
  const listen =
    prefs.sound &&
    prefs.volume > 0 &&
    globalThis.SpeechSynthesisUtterance &&
    localVoice(globalThis.speechSynthesis);
  const id = state[FACES.indexOf(m[0]) * 9 + 4];
  return `<div class="simpleCue"><div class="cueLine"><i class="dot" style="--tile:${palette[id]}"></i>Sisi ${labels[m[0]].toLowerCase()} · ${names[id]}${showLetter ? `<b class="letter">${m}</b>` : ''}${listen ? '<button data-act="speak" aria-label="Bacakan petunjuk" class="listen">' + ico('Volume2') + '</button>' : ''}</div>
    <h2 class="cueTitle">${direction(m)}<span>${cue(m).text}</span></h2></div>`;
}
function gesture(m) {
  const { dir } = cue(m);
  if (!dir) return '';
  return `<svg width="27" height="27" viewBox="0 0 24 24" style="transform:rotate(${angles[dir]}deg)" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 13V3.5a1.8 1.8 0 0 1 3.6 0v6.4c0-2.4 3.4-2.4 3.4 0v1a1.65 1.65 0 0 1 3.3 0v1c2.1-.6 2.6 1.8 2.1 4.3l-.8 3.5A3 3 0 0 1 17.7 22H12a5 5 0 0 1-3.9-2L3 13.5c-1.2-1.8.9-3.7 2.5-2.6L9 13.5"/></svg>`;
}
export function choices(m) {
  const f = m[0],
    half = m.endsWith('2');
  const opts = half ? [f, f + '2'] : [f, f + "'"];
  if (!half && ['L', 'D', 'F', 'B'].includes(f)) opts.reverse();
  return `<div class="grid2 tight directions">${opts.map((turn) => btn('answer', (half ? '' : gesture(turn)) + (half ? (turn.length === 1 ? 'Seperempat' : 'Setengah') : 'FB'.includes(f) ? (turn.length === 1 ? 'Searah' : 'Berlawanan') : cue(turn).label), '', half ? 'dirBtn half' : 'dirBtn', `data-move="${turn}"`)).join('')}</div>`;
}
export const turnKeys = (html) =>
  `<details class="fold"><summary>Tombol notasi</summary>${html}</details>`;
// Dua geseran 90° pada lapisan yang sama dapat mewakili satu langkah 180°.
export function progressOf(moves, history) {
  let index = 0,
    pending;
  for (const turn of history) {
    const expected = pending || moves[index];
    if (turn === expected) {
      index++;
      pending = null;
      continue;
    }
    if (expected?.endsWith('2') && (turn === expected[0] || turn === expected[0] + "'")) {
      pending = turn;
      continue;
    }
    return { aligned: false, index };
  }
  return { aligned: true, index, next: pending || moves[index], partial: !!pending };
}
