import { $, ico, btn, icon, tokens, orientation, speed } from './ui.js';
import { prefs } from './storage.js';
import { move, inverse, instruction } from './cube-engine.js';
import { sound } from './audio.js';
import { wait } from './cube-animation.js';
// Each frame is recomputed from an immutable checkpoint, including after jumps or repetition.
export function guide(
  app,
  {
    start,
    moves,
    title = 'Panduan solusi',
    finish = 'Rubik selesai!',
    back = 'Kembali',
    onEnd,
    onExit,
    auto = false,
  },
) {
  const { view, queue } = app;
  const frames = [start];
  for (const m of moves) frames.push(move(frames.at(-1), m));
  let pos = 0,
    playing = false,
    generation = 0,
    reported = false,
    animating = false;
  queue.cancel();
  view.mode = 'guide';
  view.reset();
  const root = $('#panel'),
    extra = $('#extra');
  if (matchMedia('(max-width:760px)').matches) $('.stage')?.scrollIntoView({ block: 'start' });
  if (extra) extra.innerHTML = '';
  $('#viewHint').innerHTML = ico('Rotate3d', 18) + ' Geser untuk melihat sisi lain';
  function draw() {
    const m = moves[pos],
      done = !m,
      pct = Math.round((100 * pos) / moves.length);
    view.set(frames[pos]);
    view.guide(m);
    $('#status').textContent = done ? 'Selesai' : pos + 1 + ' / ' + moves.length + ' langkah';
    $('.stage').classList.toggle('win', done);
    root.innerHTML = `<div class="between play-guide"><h2>${title}</h2>${speed()}</div>
      ${orientation(start)}
      <div class="between small"><b>${pos} dari ${moves.length} selesai · ${pct}%</b><span class="muted" id="estimate"></span></div>
      <progress max="${moves.length}" value="${pos}"></progress>
      ${
        done
          ? `<div class="feedback success flash"><h3 class="inline">${ico('CircleCheck')}${finish}</h3></div>`
          : `<div class="inline"><b class="bigstep">${m}</b><div><small>Langkah ${pos + 1}</small><div class="small">${instruction(m)}</div></div></div>`
      }
      <div class="steps">
        ${icon('rewind', 'SkipBack', 'Kembali ke awal', !pos ? 'disabled' : '')}
        ${icon('prev', 'StepBack', 'Langkah sebelumnya', !pos ? 'disabled' : '')}
        ${btn('auto', playing ? 'Jeda' : done ? 'Putar ulang' : 'Otomatis', playing ? 'Pause' : 'Play', 'primary')}
        ${icon('next', 'StepForward', 'Langkah berikutnya', done ? 'disabled' : '')}
        ${icon('repeat', 'Repeat', 'Ulangi langkah terakhir', pos ? '' : 'disabled')}
      </div>
      <div class="grid2 tight">${btn('back', back, 'X')}${btn(done ? 'rewind' : 'next', done ? 'Dari awal' : 'Langkah berikutnya', done ? 'RotateCcw' : 'StepForward')}</div>
      ${done ? '' : `<small>Ikuti setiap putaran dari sisi yang disebutkan. Pilih satu notasi untuk meninjau posisi sebelum putaran itu.</small>`}
      ${tokens(moves, pos, true)}`;
    estimate();
    if (done && !reported) {
      reported = true;
      sound('win');
      onEnd?.();
    }
  }
  function estimate() {
    if ($('#estimate'))
      $('#estimate').textContent =
        'Sisa ±' +
        Math.ceil(((moves.length - pos) * (prefs.motion ? 1.3 : 0.65)) / prefs.speed) +
        ' dtk';
  }
  function stop() {
    generation++;
    playing = false;
    animating = false;
    view.cancel();
    draw();
  }
  async function step(direction = 1) {
    if (animating || !frames[pos + direction]) return;
    const k = generation;
    animating = true;
    const m = direction > 0 ? moves[pos] : inverse(moves[pos - 1]);
    view.guide(m);
    await wait((prefs.motion ? 630 : 585) / prefs.speed);
    if (!app.live() || generation !== k) return;
    await view.spin(m, prefs.motion ? 670 / prefs.speed : 55);
    if (!app.live() || generation !== k) return;
    pos += direction;
    sound('turn');
    animating = false;
    if (pos === moves.length) playing = false;
    draw();
  }
  async function play() {
    if (playing || animating) {
      stop();
      return;
    }
    if (pos === moves.length) pos = 0;
    const k = generation;
    playing = true;
    draw();
    while (playing && k === generation && app.live()) await step();
  }
  function action(a) {
    if (a === 'auto') {
      play();
      return;
    }
    if (a === 'back') {
      generation++;
      playing = false;
      view.cancel();
      view.guide();
      $('.stage').classList.remove('win');
      onExit(reported);
      return;
    }
    if (a.startsWith('jump-') || a === 'rewind') {
      stop();
      pos = a === 'rewind' ? 0 : Number(a.split('-')[1]);
      draw();
      return;
    }
    if (!['next', 'prev', 'repeat'].includes(a)) return;
    if (animating && !playing) return;
    if (playing) stop();
    if (a === 'repeat' && pos) {
      pos--;
      draw();
    }
    step(a === 'prev' ? -1 : 1);
  }
  draw();
  if (auto) play();
  return {
    action,
    change: estimate,
    key: (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        play();
      } else if (e.key === 'ArrowRight') action('next');
      else if (e.key === 'ArrowLeft') action('prev');
    },
    hide: () => {
      if (playing) stop();
    },
    destroy: () => {
      generation++;
      playing = false;
      view.cancel();
      view.guide();
    },
  };
}
