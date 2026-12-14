import { moveHint } from './simple.js';
import { $, ico, btn, tokens, orientation, speed } from './ui.js';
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
    const expanded = !!root.querySelector('#guideMore[open]');
    root.innerHTML = `<div class="between play-guide"><b>${done ? title : 'Langkah ' + (pos + 1) + ' dari ' + moves.length}</b><span class="muted small" id="estimate"></span></div>
    <progress max="${moves.length}" value="${pos}" aria-label="${pct}% selesai"></progress>
    ${
      done
        ? `<div class="reward"><img alt="" src="./assets/icons/star.webp"><div><h2>${finish}</h2><p>${moves.length} langkah selesai</p></div></div>`
        : moveHint(m, frames[pos]) + orientation(frames[pos])
    }
    ${done ? btn('back', back, 'CircleCheck', 'primary full') : playing ? btn('auto', 'Jeda', 'Pause', 'primary full') : btn('next', 'Langkah berikutnya', 'StepForward', 'primary full')}
    <div class="grid2 tight">${btn('prev', 'Sebelumnya', 'StepBack', '', pos ? '' : 'disabled')}${playing ? btn('repeat', 'Ulangi', 'Repeat', '', pos ? '' : 'disabled') : btn('auto', done ? 'Putar ulang' : 'Otomatis', 'Play')}</div>
    <details id="guideMore" class="fold" ${expanded ? 'open' : ''}><summary>Kecepatan dan notasi · ${pct}%</summary>
    <div class="col"><div class="between"><label for="speed">Kecepatan</label>${speed()}</div>
    ${done ? '' : `<p>${instruction(m)}</p>`}
    <div class="grid2 tight">${btn('rewind', 'Dari awal', 'SkipBack', '', !pos ? 'disabled' : '')}${btn('repeat', 'Ulangi langkah', 'Repeat', '', pos ? '' : 'disabled')}</div>
    <small>Ketuk satu gerakan untuk kembali ke awal gerakan itu.</small>${tokens(moves, pos, true)}</div></details>
    ${done ? '' : btn('back', back, 'X', 'ghost')}`;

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
