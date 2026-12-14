import { icons } from '../vendor/icons.js';
import { prefs } from './storage.js';
import { names, palette, FACES } from './cube-engine.js';
export const $ = (s) => document.querySelector(s);

export const esc = (s) =>
  String(s).replace(
    /[<>"'&]/g,
    (c) => ({ '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '&': '&amp;' })[c],
  );
export const ico = (name, n = 20) =>
  name
    ? `<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.Box}</svg>`
    : '';
export const btn = (act, text, ic = '', cls = '', attr = '') =>
  `<button class="btn ${cls}" data-act="${act}" ${attr}>${ico(ic, 19)}${text}</button>`;
export const icon = (act, ic, title, attr = '') =>
  `<button class="icon" title="${title}" aria-label="${title}" data-act="${act}" ${attr}>${ico(ic)}</button>`;
export const link = (to, text, ic, cls = '') =>
  `<a class="btn ${cls}" href="#${to}">${ico(ic)}${text}</a>`;
export const opt = (a, selected) =>
  a
    .map(
      ([v, l]) =>
        `<option value="${esc(v)}" ${String(v) === String(selected) ? 'selected' : ''}>${esc(l)}</option>`,
    )
    .join('');
export const speed = () =>
  `<select id="speed" aria-label="Kecepatan animasi">${opt(
    [0.25, 0.5, 1, 1.5, 2, 3].map((v) => [v, v + '×']),
    prefs.speed,
  )}</select>`;
export const split = (choices, selected) =>
  `<div class="seg">${choices.map(([act, text, ic]) => `<button class="${act === selected ? 'selected' : ''}" data-act="${act}" aria-pressed="${act === selected}">${ico(ic, 17)}${text}</button>`).join('')}</div>`;
export const head = (title, side = '', sub = '') =>
  `<div class="between pagehead"><div><h1>${title}</h1>${sub ? '<p>' + sub + '</p>' : ''}</div>${side}</div>`;
export const main = (html) => {
  $('#main').innerHTML = `<div class="wrap page">${html}</div>`;
};
export const orbits = '<div class="orbits" aria-hidden="true"><i></i><i></i><i></i><i></i></div>';
export const stage = (title, hint = 'Geser bidang untuk memutar lapisan') => `<div class="stage">
 <div class="stageTop"><span class="badge" id="status">${title}</span>
 <div class="inline tight">${icon('cameraReset', 'Rotate3d', 'Atur ulang kamera')}${icon('expand', 'Maximize', 'Layar penuh')}</div></div>
 ${orbits}<div class="viewport" id="viewport"></div>
 <div class="stageBottom"><div class="hint" id="viewHint">${ico('Hand', 17)} ${hint}</div></div></div>`;
export const workspace = (title, panel, side = '', badge = 'Kubus 3×3', hint) =>
  main(
    head(title, side) +
      `<div class="work"><div class="col" id="left">${stage(badge, hint)}<div id="extra"></div></div><section id="panel" class="panel col compact">${panel}</section></div>`,
  );
export function tokens(moves, pos = -1, clickable = false) {
  return `<div class="tokens">${moves.map((m, i) => `<${clickable ? 'button data-act="jump-' + i + '"' : 'span'} class="${pos === i ? 'now' : pos > i ? 'done' : ''}">${esc(m)}</${clickable ? 'button' : 'span'}>`).join('')}</div>`;
}
export function keyboard(extended = false) {
  const bases = extended
    ? ['M', 'E', 'S', 'x', 'y', 'z', 'Rw', 'Lw', 'Uw', 'Dw', 'Fw', 'Bw']
    : ['R', 'L', 'U', 'D', 'F', 'B'];
  return `<div class="tiles">${['', "'", '2'].flatMap((s) => bases.map((b) => `<button data-act="turn" data-move="${b + s}">${b + s}</button>`)).join('')}</div>`;
}
export function orientation(s) {
  return `<div class="row small">${[4, 22, 13].map((i, j) => `<span><i class="dot" style="--tile:${palette[s[i]]}"></i> ${['Atas', 'Depan', 'Kanan'][j]} ${names[s[i]]}</span>`).join('')}</div>`;
}
export const metric = (label, val) =>
  `<div class="card metric"><small>${label}</small><strong>${val}</strong></div>`;
let toastID;
export function toast(msg, ms = 3200) {
  clearTimeout(toastID);
  $('#toast').textContent = msg;
  toastID = setTimeout(() => ($('#toast').textContent = ''), ms);
}
export function modal(title, content) {
  const sheet = $('#sheet');
  sheet.innerHTML = `<div class="between"><h2 id="sheetTitle">${title}</h2>${icon('close', 'X', 'Tutup')}</div>${content}`;
  if (!sheet.open) sheet.showModal();
}
export const close = () => $('#sheet').close();
export function feedback(text, type = '') {
  const root = $('#feedback');
  if (!root) return toast(text);
  root.className = 'feedback ' + type;
  root.textContent = text;
}
export function faceGrid(s, f, marks = [], action = 'paint', disabled = false) {
  const offset = FACES.indexOf(f) * 9;
  return `<div class="face">${[...s.slice(offset, offset + 9)]
    .map(
      (v, i) =>
        `<button aria-label="${f} ${i + 1} ${names[v]}" data-act="${action}" data-idx="${offset + i}" class="${marks.includes(offset + i) ? 'error' : ''}" style="--tile:${palette[v]}" ${disabled || i === 4 ? 'disabled' : ''}>${i === 4 ? f : prefs.symbols ? names[v][0].toUpperCase() : ''}</button>`,
    )
    .join('')}</div>`;
}
export function net(s, marks = [], editable = true, focus = null) {
  function face(f) {
    if (!focus) return faceGrid(s, f, marks, 'paint', !editable);
    const i = FACES.indexOf(f) * 9;
    const cells = [...s.slice(i, i + 9)]
      .map(
        (v, j) =>
          `<span class="${marks.includes(i + j) ? 'error' : ''}" style="--tile:${palette[v]}">${j === 4 ? f : prefs.symbols ? names[v][0].toUpperCase() : ''}</span>`,
      )
      .join('');
    return `<button class="pickFace ${f === focus ? 'on' : ''}" data-act="focus" data-side="${f}" aria-label="Perbesar sisi ${f}">${cells}</button>`;
  }
  return `${focus ? '<small>Pilih sisi pada jaring, lalu warnai kotak besar di bawahnya.</small>' : ''}<div class="net">${['U', 'L', 'F', 'R', 'B', 'D'].map((f, i) => `<div style="grid-area:${['1/2', '2/1', '2/2', '2/3', '2/4', '3/2'][i]}">${face(f)}</div>`).join('')}</div>`;
}
export const fmtTime = (ms) => {
  const t = Math.max(0, Math.round(ms)),
    pad = (n) => String(n).padStart(2, '0');
  return (
    pad(Math.floor(t / 60000)) +
    ':' +
    pad(Math.floor(t / 1000) % 60) +
    '.' +
    String(t % 1000).padStart(3, '0')
  );
};
export const toggle = (k, text, checked) =>
  `<label class="switchrow">${text}<input type="checkbox" data-pref="${k}" ${checked ? 'checked' : ''}></label>`;
export const routeList = [
  ['beranda', 'Beranda', 'House'],
  ['solver', 'Solver', 'ScanLine'],
  ['simulasi', 'Simulasi', 'Box'],
  ['belajar', 'Belajar', 'BookOpen'],
  ['tantangan', 'Tantangan', 'Trophy'],
  ['timer', 'Timer', 'Timer'],
  ['statistik', 'Statistik', 'ChartColumn'],
];
export function navigation(route) {
  $('#header').innerHTML =
    `<div class="bar wrap"><a href="#beranda" class="brand"><img src="./assets/icons/mark.svg" alt=""><span>RubikPro <b>3D</b></span></a>
    <nav class="links" aria-label="Utama">${routeList.map(([r, t]) => `<a href="#${r}" class="hlink ${route === r ? 'active' : ''}" ${r === route ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
    <div class="tools">${icon('theme', prefs.theme === 'dark' ? 'Sun' : 'Moon', 'Ganti tema')}<span class="sep"></span><a class="icon" aria-label="Pengaturan" title="Pengaturan" href="#pengaturan">${ico('Settings', 21)}</a><div class="mobile">${icon('menu', 'Menu', 'Menu')}</div></div></div>`;
  $('#bottom').innerHTML =
    routeList
      .slice(0, 4)
      .map(
        ([r, t, ic]) => `<a href="#${r}" class="${route === r ? 'active' : ''}">${ico(ic, 21)}${t}</a>`,
      )
      .join('') + `<button data-act="menu">${ico('Menu')}Lainnya</button>`;
}
export function showMenu() {
  modal(
    'Menu',
    `<div class="col tight">${[...routeList, ['pengaturan', 'Pengaturan', 'Settings']].map(([r, t, ic]) => link(r, t, ic)).join('')}</div>`,
  );
}
