import { FACES, names, palette } from './cube-engine.js';
import { btn, opt, faceGrid, icon, ico } from './ui.js';
import { prefs } from './storage.js';

export const order = 'FRBLUD';
export const topColor = (side) => ({ U: 'B', D: 'F' })[side] || 'U';
export function missing(state, f) {
  const i = 9 * FACES.indexOf(f);
  return state.slice(i, i + 9).split('.').length - 1;
}
export function firstOpen(state, after = '') {
  const begin = after ? order.indexOf(after) + 1 : 0;
  return [...(order.slice(begin) + order.slice(0, begin))].find((f) => missing(state, f) > 0);
}
export function stepTemplate() {
  return `<div class="between"><label for="faceFocus" id="faceTitle"></label><select id="faceFocus" aria-label="Pilih sisi"></select></div>
 <div class="sideNote" id="topRef"></div>
 <div id="enlarged" class="oneFace"></div>
 <div class="between pickRow"><b>Pilih warna, lalu ketuk kotak</b><div class="inline tight">${icon('undoPaint', 'Undo2', 'Urungkan warna', 'id="undoPaint"')}${icon('erase', 'Eraser', 'Hapus warna', 'id="eraser"')}</div></div>
 <div id="palette" aria-label="Warna"></div>
 <div id="faceButtons" class="inline tight"></div>`;
}
export function updateStep($, state, focus, color, marks) {
  const pos = order.indexOf(focus),
    top = topColor(focus);
  const dot = (f) => `<i class="dot" style="--tile:${palette[f]}"></i> ${names[f]}`;
  $('#faceTitle').textContent = `Sisi ${pos + 1} dari 6`;
  $('#faceFocus').innerHTML = opt(
    [...order].map((f, i) => [f, `${i + 1}. ${names[f]}${missing(state, f) ? '' : ' ✓'}`]),
    focus,
  );
  $('#topRef').innerHTML = `Pusat ${dot(focus)} menghadapmu. Pusat ${dot(top)} di atas.`;
  $('#enlarged').innerHTML = faceGrid(state, focus, marks).replace(
    '>' + focus + '</button>',
    '>' + ico('Lock', 18) + '</button>',
  );
  $('#palette').innerHTML =
    `<div class="colorChoices">${[...FACES].map((f) => `<button data-act="color" data-color="${f}" aria-pressed="${color === f}" aria-label="${names[f]}" class="${color === f ? 'picked' : ''}"><i style="--tile:${palette[f]}">${color === f ? ico('Check', 17) : prefs.symbols ? names[f][0].toUpperCase() : ''}</i><span>${names[f]}<small>${state.split(f).length - 1}/9</small></span></button>`).join('')}</div>`;
  const full = !state.includes('.');
  $('#faceButtons').innerHTML =
    (pos > 0 ? btn('previousFace', 'Kembali', '', 'prevFace', 'aria-label="Sisi sebelumnya"') : '') +
    (full
      ? btn('solve', 'Cari solusi', 'Sparkles', 'primary grow', 'id="solve"')
      : btn('nextFace', 'Sisi berikutnya', 'Check', 'primary grow'));
}
