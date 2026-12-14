import { $, ico, link, orbits } from './ui.js';
import { prefs, data } from './storage.js';
import { SOLVED, apply } from './cube-engine.js';
import { seeded } from './scramble.js';
export function home({ view }) {
  const rng = seeded('bintang');
  const stars = Array.from({ length: 115 }, (_, i) => {
    const x = rng() * 800,
      y = rng() * 550;
    return i < 7
      ? `<path d="M${x} ${y - 4}v8m-4-4h8" stroke="currentColor" opacity=".65"/>`
      : `<circle cx="${x}" cy="${y}" r="${0.45 + rng() * 1.35}" fill="currentColor" opacity="${rng() * 0.75 + 0.15}"/>`;
  }).join('');
  const cards = [
    [
      'belajar',
      'book',
      'Belajar dari Nol',
      data.lessons.length ? data.lessons.length + ' dari 16 bab selesai' : '16 bab interaktif',
      '#804fff22',
    ],
    ['tantangan/0', 'trophy', 'Tantangan Harian', 'Raih XP setiap hari', '#ffa1391c'],
    ['timer', 'timer', 'Timer', 'Uji kecepatanmu', '#15c59b20'],
    ['statistik', 'chart', 'Statistik', 'Pantau progresmu', '#2b73ff2a'],
  ];
  $('#main').innerHTML = `<div class="home"><div class="wrap">
    <section class="hero"><div class="intro">
      <div class="eyebrow">Simulator Rubik 3×3</div>
      <h1>Kuasai Rubik<br><span>lebih mudah.</span></h1>
      <p>Temukan solusi langkah demi langkah, berlatih di simulator 3D, dan pecahkan rekor waktumu.</p>
      <div class="actions">${link('solver', 'Selesaikan Rubik Saya', 'ScanLine', 'primary')}${link('simulasi', 'Mulai Bermain', 'Play')}</div>
    </div>
    <div class="showcase"><div class="sky" aria-hidden="true"><svg viewBox="0 0 800 550" preserveAspectRatio="none">${stars}</svg></div>
    ${orbits}<div class="viewport" id="viewport"></div>
    <div class="hint">${ico('Rotate3d', 19)} Geser untuk memutar kubus</div></div></section>
    <section class="quick"><div class="heading"><h2>Akses cepat</h2></div>
    <div class="quicklist">${cards.map(([r, img, t, sub, shine]) => `<a class="feature" href="#${r}" style="--shine:${shine}"><img src="./assets/icons/${img}.webp" alt=""><div><h3>${t}</h3><small>${sub}</small></div></a>`).join('')}</div></section>
  </div></div>`;
  view.mount($('#viewport'), 'orbit', prefs);
  view.set(apply(SOLVED, "L U R' D2 B U' F2 R U2"));
  return {};
}
