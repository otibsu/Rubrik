import { $, ico } from './ui.js';
import { prefs, data } from './storage.js';
import { SOLVED, apply } from './cube-engine.js';
import { lessons } from './lessons.js';

export function home({ view }) {
  const next = lessons.findIndex((_, i) => !data.lessons.includes(i));
  const actions = [
    [
      next < 0 ? 'belajar' : 'belajar/' + (next + 1),
      'read',
      'Belajar',
      next < 0 ? 'Pilih bab' : next === 0 ? 'Mulai dari nol' : 'Lanjut bab ' + (next + 1),
    ],
    ['simulasi', 'game', 'Main Bebas', 'Putar sesukamu'],
    ['solver', 'search', 'Bantu Susun', 'Untuk Rubik asli'],
  ];
  const scenery = ['cloud', 'puff', 'puff', 'cloud', 'star', 'star', 'star']
    .map((item, i) => `<img class="sky-art art-${i}" src="./assets/icons/${item}.webp" alt="">`)
    .join('');
  $('#main').innerHTML = `<section class="welcome">
    <div class="scenery" aria-hidden="true">${scenery}${[1, 2, 3, 4, 5].map((i) => `<i class="glint g${i}"></i>`).join('')}</div>
    <h1>Yuk, main <span>Rubik!</span></h1>
    <div class="floating"><div class="viewport" id="viewport"></div></div>
    <div class="hint drag-tip">${ico('Hand', 20)} Geser untuk memutar</div>
    <nav class="choose" aria-label="Pilih kegiatan">${actions.map(([path, img, title, info]) => `<a class="choice ${img}" href="#${path}"><img alt="" src="./assets/icons/${img}.webp"><span><strong>${title}</strong><small>${info}</small></span></a>`).join('')}</nav>
  </section>`;
  view.mount($('#viewport'), 'orbit', prefs);
  view.set(apply(SOLVED, "L U R' D2 B U' F2 R U2"));
  return {};
}
