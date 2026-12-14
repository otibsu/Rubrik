import { turnKeys } from './simple.js';
import { main, head, btn, icon, ico, workspace, $, keyboard, toggle, fmtTime, feedback } from './ui.js';
import { prefs, data, record, save } from './storage.js';
import { scramble } from './scramble.js';
import { solved, move } from './cube-engine.js';
import { sound } from './audio.js';
import { keyMove } from './learning.js';
import { chart, table, statsLine, best, adjusted } from './records.js';
export function page(app, arg) {
  const virtual = arg === 'virtual',
    mode = virtual ? 'virtual' : 'fisik',
    { view, queue } = app;
  let mix,
    state,
    phase,
    stamp,
    frame,
    actions = 0,
    lastBeep,
    penalty = 'ok';
  const list = () => data.runs.filter((r) => r.mode === mode);
  function updateHistory() {
    const rows = list();
    $('#times').innerHTML = `${statsLine(rows)}<div class="grid2 wideResults">
      <section class="panel col"><h2>Perkembangan waktu</h2>${chart(rows)}</section>
      <section class="panel col"><h2>Riwayat · ${rows.length}</h2>${table(rows, true)}</section></div>
      <details><summary>Cara menghitung waktu dan penalti</summary><p>Ao5 dan Ao12 memakai 5 atau 12 hasil terakhir dalam mode ini. Hasil tercepat dan terlambat dibuang, lalu sisanya dirata-ratakan. Dua DNF membuat rata-rata DNF. Penalti +2 menambah dua detik. Saat inspeksi, lewat 15 detik mendapat +2 dan lewat 17 detik menjadi DNF. Koreksi catatan melalui pilihan penalti pada riwayat.</p></details>`;
  }
  function reset() {
    queue.cancel();
    cancelAnimationFrame(frame);
    phase = 'idle';
    penalty = 'ok';
    lastBeep = null;
    actions = 0;
    mix = scramble(3);
    state = mix.state;
    const controls = `<div class="col">
     <div class="seg"><a class="btn grow ${virtual ? 'ghost' : 'primary'}" href="#timer">${ico('Hand', 18)}Fisik</a><a class="btn grow ${virtual ? 'primary' : 'ghost'}" href="#timer/virtual">${ico('Box', 18)}Virtual</a></div>
     <div class="between"><b>Urutan acakan</b>${icon('mix', 'Shuffle', 'Acakan baru', 'id="mix"')}</div><p class="sequence">${mix.moves.join(' ')}</p>
     <button class="pad col tight center" id="pad" data-act="tap"><strong class="time-big" id="clock">00:00.000</strong><span id="prompt">${virtual ? 'Ketuk untuk bersiap' : 'Ketuk atau tekan spasi untuk mulai'}</span></button>
     <div id="feedback"></div>
     ${virtual ? turnKeys(keyboard()) : ''}
     <div class="between">${toggle('inspection', 'Inspeksi 15 detik', prefs.inspection)}${btn('cancel', 'Batalkan', 'RotateCcw', 'ghost', 'disabled id="cancelTimer"')}</div>
     <small>${virtual ? 'Waktu berjalan saat putaran pertama dan berhenti ketika enam sisi selesai.' : 'Acak Rubik fisik sesuai urutan di atas. Ketuk angka atau tekan spasi untuk mulai dan berhenti.'}</small>
     </div>`;
    if (virtual) {
      workspace('Timer Rubik', controls, '', 'Virtual');
      view.mount($('#viewport'), 'play', prefs);
      view.onTurn = turn;
      view.set(state);
    } else
      main(
        head('Timer Rubik') + `<div class="panel" style="max-width:850px;margin:auto">${controls}</div>`,
      );
    $('.page').insertAdjacentHTML(
      'beforeend',
      '<div class="col" id="times" style="margin-top:24px"></div>',
    );
    updateHistory();
  }
  function tick() {
    if (!app.live() || !['inspect', 'running'].includes(phase)) return;
    const t = performance.now() - stamp;
    if (phase === 'inspect') {
      const sec = Math.ceil((15000 - t) / 1000);
      if (sec <= 5 && sec >= 0 && lastBeep !== sec) {
        sound('tick');
        lastBeep = sec;
      }
      $('#clock').textContent = t > 17000 ? 'DNF' : t > 15000 ? '+2' : fmtTime(15000 - t);
      if (t > 17000) {
        stop(true);
        return;
      }
    } else $('#clock').textContent = fmtTime(t);
    frame = requestAnimationFrame(tick);
  }
  function prepare() {
    if (phase === 'finished') {
      reset();
      return;
    }
    if (phase === 'running') {
      if (!virtual) stop(false);
      return;
    }
    if (phase === 'inspect' || phase === 'ready') {
      if (!virtual) begin();
      return;
    }
    $('[data-pref=inspection]').disabled = true;
    $('#mix').disabled = true;
    $('#cancelTimer').disabled = false;
    if (virtual) $('#pad').disabled = true;
    if (prefs.inspection) {
      phase = 'inspect';
      stamp = performance.now();
      $('#prompt').textContent = virtual
        ? 'Putar lapisan untuk mulai'
        : 'Ketuk atau tekan spasi untuk mulai';
      tick();
    } else if (virtual) {
      phase = 'ready';
      $('#prompt').textContent = 'Putar lapisan pertama untuk mulai';
    } else begin();
  }
  function begin() {
    if (phase === 'inspect') {
      const d = performance.now() - stamp;
      if (d > 17000) {
        stop(true);
        return;
      }
      if (d > 15000) penalty = '+2';
    }
    cancelAnimationFrame(frame);
    phase = 'running';
    if (virtual) $('#pad').disabled = true;
    stamp = performance.now();
    data.games++;
    save();
    $('#mix').disabled = true;
    $('#pad').classList.add('running');
    $('#prompt').textContent = virtual
      ? 'Selesaikan keenam sisi'
      : 'Ketuk atau tekan spasi untuk berhenti';
    tick();
  }
  function stop(dnf) {
    cancelAnimationFrame(frame);
    if (dnf) {
      penalty = 'DNF';
      data.games++;
    }
    const ms = dnf ? 0 : performance.now() - stamp;
    phase = 'finished';
    document.querySelectorAll('.tiles button').forEach((button) => {
      button.disabled = true;
    });
    $('#pad').disabled = false;
    $('#pad').classList.remove('running');
    $('#mix').disabled = false;
    const pb = best(list()),
      r = record(mode, ms, actions, false, penalty);
    $('#clock').textContent = dnf ? 'DNF' : fmtTime(ms);
    $('#prompt').textContent = 'Ketuk untuk acakan berikutnya';
    $('#cancelTimer').disabled = true;
    if (dnf) feedback('Batas inspeksi terlewati. Hasil dicatat DNF.', 'error');
    else {
      sound('win');
      feedback(
        (adjusted(r) < pb ? 'Rekor pribadi! ' : 'Waktu tersimpan. ') +
          (penalty === '+2' ? 'Penalti +2 detik. ' : '') +
          (virtual ? actions + ' gerakan.' : ''),
        'success',
      );
    }
    updateHistory();
  }
  function turn(m) {
    if (!virtual || phase === 'finished') return;
    if (phase === 'idle' && prefs.inspection) {
      prepare();
      return;
    }
    $('[data-pref=inspection]').disabled = true;
    $('#cancelTimer').disabled = false;
    if (phase !== 'running') begin();
    if (phase !== 'running') return;
    queue.queue(async (valid) => {
      if (phase !== 'running') return;
      await view.spin(m, prefs.motion ? 148 : 25);
      if (!valid()) return;
      state = move(state, m);
      view.set(state);
      sound('turn');
      actions++;
      $('#status').textContent = actions + ' gerakan';
      if (solved(state)) stop(false);
    });
  }
  reset();
  return {
    action(a, b) {
      if (a === 'mix' || a === 'cancel') reset();
      if (a === 'tap') prepare();
      if (a === 'turn') turn(b.dataset.move);
    },
    key(e) {
      if (e.code === 'Space') {
        e.preventDefault();
        prepare();
        return;
      }
      const m = keyMove(e);
      if (m) turn(m);
    },
    change(el) {
      if (el.dataset.result !== undefined) {
        const r = list()[Number(el.dataset.result)];
        if (r.ms === 0 && el.value !== 'DNF') {
          el.value = 'DNF';
          feedback('Inspeksi berakhir sebelum ada waktu penyelesaian.');
          return;
        }
        r.penalty = el.value;
        save();
        updateHistory();
      }
    },
    destroy() {
      cancelAnimationFrame(frame);
    },
  };
}
