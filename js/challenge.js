import { turnKeys } from './simple.js';
import {
  main,
  head,
  btn,
  link,
  ico,
  workspace,
  keyboard,
  feedback,
  $,
  tokens,
  orientation,
  speed,
  fmtTime,
} from './ui.js';
import { prefs, day, data, save, record, activeDay, level, streak } from './storage.js';
import { scramble, seeded } from './scramble.js';
import { keyMove, target } from './learning.js';
import { SOLVED, apply, parse, move } from './cube-engine.js';
import { sound } from './audio.js';
const cases = [
  [
    'Tantangan harian',
    'Acakan yang sama sepanjang hari. Selesaikan keenam sisi.',
    'CalendarDays',
    'solved',
  ],
  ['Tanpa bantuan', 'Selesaikan Rubik tanpa petunjuk maupun urungkan.', 'Target', 'solved'],
  ['Salib putih', 'Cocokkan empat rusuk putih dan warna sampingnya dengan pusat.', 'Plus', 'cross'],
  ['Satu lapisan', 'Rapikan sisi putih dan semua warna baris di sampingnya.', 'Layers3', 'first'],
  [
    'Kejar waktu',
    'Selesaikan kubus sebelum 60 detik. Waktu dimulai pada gerakan pertama.',
    'Timer',
    'solved',
  ],
  ['Hemat gerakan', 'Selesaikan dalam delapan gerakan atau kurang.', 'Gauge', 'solved'],
  ['Ingat algoritma', 'Hafalkan rangkaian, lalu ulangi tanpa melihat contoh.', 'BookOpen', 'sequence'],
];
export function page(app, arg) {
  const id = Number(arg),
    date = day(),
    key = date + '-' + id;
  if (!cases[id]) {
    const rank = level();
    main(
      head('Mode tantangan', '', 'Setiap misi memberi 50 XP untuk keberhasilan pertama hari ini.') +
        `<div class="col">
      <div class="between"><span class="badge">${ico('Medal')}${rank.name} · ${rank.score} XP</span><span class="inline gold">${ico('Flame')}${streak()} hari aktif beruntun</span></div>
      <div class="grid3">${cases.map(([title, sub, ic], i) => `<a class="card action" href="#tantangan/${i}"><div class="between full">${ico(ic, 28)}<small class="${data.challenges.includes(date + '-' + i) ? 'green' : 'gold'}">${data.challenges.includes(date + '-' + i) ? 'Tuntas hari ini' : '+50 XP'}</small></div><h3>${title}</h3><p>${sub}</p></a>`).join('')}</div></div>`,
    );
    return {};
  }
  const { view, queue } = app,
    [title, desc, , goal] = cases[id];
  const mem = parse("R U R' U' R' F R F'");
  let initial =
    id === 6
      ? apply(SOLVED, "F R' F' R U R U' R'")
      : id === 2
        ? apply(SOLVED, 'R2 B F2 U')
        : id === 3
          ? apply(SOLVED, "R' D R L D' L'")
          : scramble([1, 2, 0, 0, 0, 1][id], seeded(key)).state;
  let state, count, playing, start, memorize, timer;
  function init() {
    clearInterval(timer);
    queue.cancel();
    state = initial;
    count = 0;
    playing = true;
    start = null;
    memorize = id === 6;
    workspace(
      title,
      `<div class="between"><h2>Target latihan</h2><span class="badge">${data.challenges.includes(key) ? 'Tuntas' : '+50 XP'}</span></div>
      <p>${desc}</p>${orientation(state)}<div id="memory">${memorize ? `<div class="col">${tokens(mem)}${btn('ready', 'Sudah hafal', 'Check', 'primary')}</div>` : ''}</div>
      <div class="between"><b id="turnCount">0 gerakan</b><strong class="time" id="clock">${id === 4 ? '01:00.000' : '00:00.000'}</strong></div>
      <div id="feedback"></div>${turnKeys(keyboard())}<div class="between">${btn('restart', 'Coba lagi', 'RotateCcw')}${speed()}</div>
      <div id="prize"></div>`,
      link('tantangan', 'Semua misi', 'List'),
      'Tantangan',
    );
    view.mount($('#viewport'), 'play', prefs);
    view.onTurn = turn;
    view.set(state);
  }
  function finish(ok, text) {
    if (!playing) return;
    playing = false;
    document.querySelectorAll('.tiles button').forEach((button) => {
      button.disabled = true;
    });
    clearInterval(timer);
    queue.cancel();
    view.set(state);
    $('#status').textContent = ok ? 'Berhasil' : 'Coba lagi';
    if (ok) {
      const award = !data.challenges.includes(key);
      if (award) data.challenges.push(key);
      activeDay();
      if (goal === 'solved') record('tantangan', performance.now() - start, count);
      save();
      sound(award ? 'level' : 'win');
      $('.stage').classList.add('win');
      feedback(
        award ? 'Misi tuntas! Kamu mendapat 50 XP.' : 'Misi tuntas! XP hari ini sudah diambil.',
        'success',
      );
      $('#prize').innerHTML = link('tantangan', 'Pilih misi berikutnya', 'Trophy', 'primary full');
    } else feedback(text, 'error');
  }
  function tick() {
    if (!playing || start === null) return;
    const elapsed = performance.now() - start;
    $('#clock').textContent = fmtTime(id === 4 ? 60000 - elapsed : elapsed);
    if (id === 4 && elapsed >= 60000) finish(false, 'Waktu habis. Coba lagi dari acakan yang sama.');
  }
  function turn(m) {
    if (!playing || memorize) return;
    queue.queue(async (valid) => {
      if (!playing) return;
      if (start === null) {
        start = performance.now();
        timer = setInterval(tick, 48);
        data.games++;
        save();
      }
      await view.spin(m, prefs.motion ? 235 / prefs.speed : 20);
      if (!valid()) return;
      state = move(state, m);
      view.set(state);
      sound('turn');
      count++;
      tick();
      if (!playing) return;
      $('#turnCount').textContent = count + ' gerakan';
      if (id === 6 && m !== mem[count - 1])
        return finish(
          false,
          'Gerakan ' + count + ' seharusnya ' + mem[count - 1] + '. Coba hafalkan kembali.',
        );
      if (id === 6 ? count === mem.length : target(state, goal)) return finish(true);
      if (id === 5 && count >= 8) finish(false, 'Batas delapan gerakan tercapai.');
    });
  }
  init();
  return {
    action(a, b) {
      if (a === 'ready') {
        memorize = false;
        $('#memory').innerHTML = '<small>Mulai dari sisi kanan. Rangkaian disembunyikan.</small>';
      }
      if (a === 'turn') turn(b.dataset.move);
      if (a === 'restart') init();
    },
    key(e) {
      const m = keyMove(e);
      if (m) turn(m);
    },
    destroy() {
      clearInterval(timer);
    },
  };
}
