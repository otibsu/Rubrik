import { moveHint } from './simple.js';
import { Timeline, apply, SOLVED, solved, inverse, parse } from './cube-engine.js';
import { data, prefs, save, record } from './storage.js';
import { solve, randomState, warmup } from './cube-solver.js';
import { guide } from './guide.js';
import { levels, scramble } from './scramble.js';
import { keyMove } from './learning.js';
import { sound } from './audio.js';
import { wait } from './cube-animation.js';
import {
  workspace,
  btn,
  icon,
  $,
  opt,
  tokens,
  keyboard,
  speed,
  feedback,
  toast,
  modal,
  net,
  fmtTime,
} from './ui.js';
export function page(app) {
  const { view, queue } = app;
  const last = data.saved;
  let t = last ? new Timeline(last.start, last.moves, last.cursor) : new Timeline(),
    start = performance.now(),
    elapsed = last?.elapsed || 0,
    help = last?.help || false,
    active = last?.active || false,
    finished = last?.finished || false,
    scrambleMoves = last?.scramble || [],
    turns = last?.turns || 0,
    player,
    hintMove,
    busy = false,
    algorithm = null,
    version = 0;
  function time() {
    return elapsed + (active ? performance.now() - start : 0);
  }
  function saveGame() {
    data.saved = {
      ...t.snapshot(),
      turns,
      elapsed: Math.round(time()),
      help,
      active,
      finished,
      scramble: scrambleMoves,
    };
    save();
  }
  function sync() {
    view.set(t.state);
    $('#status').textContent = t.cursor + ' langkah';
    $('#undo').disabled = t.cursor === 0;
    $('#redo').disabled = t.cursor >= t.moves.length;
    $('#repeatGame').disabled = !scrambleMoves.length;
    const atRest = solved(t.state);
    $('#hint').hidden = $('#showSolution').hidden = atRest;
    $('#playAssist').hidden = atRest && !t.cursor;
    $('#undo').hidden = !t.cursor;
    $('#playTip').hidden = !!hintMove || (finished && !!$('#feedback').textContent);
    $('#playTip').innerHTML = atRest
      ? '<h2>Yuk, acak Rubik!</h2><p>Lalu coba susun kembali warnanya.</p>'
      : '<h2>Satukan warnanya</h2><p>Geser kotak sampai tiap sisi punya satu warna.</p>';
    $('#tipMove').innerHTML = hintMove
      ? moveHint(hintMove, t.state) + btn('applyHint', 'Coba gerakan ini', 'Play', 'full')
      : '';

    $('#history').innerHTML = t.cursor
      ? tokens(t.moves.slice(Math.max(0, t.cursor - 120), t.cursor))
      : '<small>Belum ada gerakan.</small>';
    $('#history').scrollTop = $('#history').scrollHeight;
    $('#mixInfo').textContent = scrambleMoves.length ? 'Acakan awal · ' + scrambleMoves.join(' ') : '';
    $('.stage').classList.toggle('win', finished);
    $('#runState').textContent = finished
      ? 'Selesai'
      : active
        ? help
          ? 'Dengan bantuan'
          : 'Mandiri'
        : 'Bermain bebas';
    if (!view.webgl) $('#flat').innerHTML = '<p class="small">Jaring 2D</p>' + net(t.state, [], false);
    saveGame();
  }
  function render() {
    player = null;
    hintMove = null;
    workspace(
      'Main Bebas',
      `<div id="playTip" class="playTip"><h2>Yuk, acak Rubik!</h2><p>Geser satu baris sampai warnanya cocok.</p></div>
      <div id="feedback" role="status"></div><div id="tipMove"></div>
      ${btn('shuffle', 'Acak Rubik', 'Shuffle', 'primary full')}
      <div id="playAssist" class="grid2 tight">${btn('undo', 'Urungkan', 'Undo2', '', 'id="undo"')}${btn('hint', 'Petunjuk', 'Lightbulb', '', 'id="hint"')}</div>
      ${btn('solve', 'Tunjukkan solusi', 'Sparkles', 'helpBtn full', 'id="showSolution"')}
      <details class="fold"><summary>Pilihan bermain</summary>
      <div class="col"><div class="between"><label for="level">Tingkat</label><select id="level">${opt(
        levels.map((x, i) => [i, x + [' · 3–5', ' · 6–10', ' · 11–15', ' · 16–25', ' · acak penuh'][i]]),
        prefs.level,
      )}</select></div>
      <div class="grid2 tight">${btn('retry', 'Ulangi acakan', 'Repeat', '', 'id="repeatGame"')}${btn('reset', 'Susun ulang', 'RotateCcw')}</div>
      <div class="grid2 tight">${btn('redo', 'Ulangi gerak', 'Redo2', '', 'id="redo"')}${btn('save', 'Simpan', 'Save')}</div>
      <small>Posisi bermain tersimpan otomatis di perangkat ini.</small>
      </div></details>
      <details class="fold"><summary>Tombol notasi dan algoritma</summary><div class="col">
      ${keyboard()}
      <details><summary>Notasi lanjutan</summary>${keyboard(true)}</details>
      <div class="between"><label for="alg">Rangkaian gerakan</label>${speed()}</div>
      <div class="inline"><input id="alg" class="grow" autocomplete="off" spellcheck="false" placeholder="R U R' U'" maxlength="1200">${icon('run', 'Play', 'Jalankan rangkaian', 'id="run"')}${icon('replay', 'Repeat', 'Ulangi rangkaian')}</div>
      <div id="algorithm" class="history"></div></div></details>
      <details class="fold"><summary>Riwayat gerakan</summary>
      <div class="col"><span class="badge" id="runState"></span><div id="history" class="history"></div><small id="mixInfo"></small></div></details>`,
      btn('info', 'Cara main', 'CircleHelp', '', 'aria-label="Cara main"'),
      '0 langkah',
      'Geser kotak untuk memutar',
    );
    $('#extra').innerHTML = `<div id="flat" ${view.webgl ? 'hidden' : ''}></div>`;

    view.mount($('#viewport'), 'play', prefs);
    view.onTurn = turn;
    $('#alg').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        run();
      }
    });
    sync();
    if (last && version === 0 && active) $('#playTip h2').textContent = 'Lanjutkan permainanmu';
  }
  function reset(state = SOLVED, moves = [], baseMoves = []) {
    version++;
    busy = false;
    queue.cancel();
    algorithm = null;
    view.guide();
    hintMove = null;
    t = new Timeline(state, baseMoves);
    scrambleMoves = moves;
    active = !solved(t.state);
    elapsed = turns = 0;
    help = finished = false;
    if (active) data.games++;
    start = performance.now();
    $('#algorithm').textContent = '';
    feedback('');
    runLabel();
    sync();
  }
  function finish() {
    if (!active || finished || !solved(t.state)) return;
    elapsed = time();
    active = false;
    finished = true;
    record('simulasi', elapsed, turns, help);
    sound('win');
    feedback(
      'Rubik selesai ' +
        (help ? 'dengan bantuan' : 'secara mandiri') +
        ' dalam ' +
        fmtTime(elapsed) +
        ' · ' +
        turns +
        ' gerakan.',
      'success',
    );
  }
  function turn(m, auto = false) {
    if (player || busy || (!auto && (algorithm?.playing || algorithm?.moving))) return;
    if (!auto && algorithm) {
      algorithm = null;
      runLabel();
      $('#algorithm').textContent = '';
    }
    const action = async (valid) => {
      const undo = m === 'undo',
        redo = m === 'redo';
      const next = undo
        ? t.cursor
          ? inverse(t.moves[t.cursor - 1])
          : null
        : redo
          ? t.moves[t.cursor]
          : m;
      if (!next) return;
      hintMove = null;
      if (undo || redo || auto) help = true;
      view.guide();
      feedback('');
      await view.spin(next, prefs.motion ? (auto ? 540 : 245) / prefs.speed : 24);
      if (!valid()) return;
      if (undo) t.undo();
      else if (redo) t.redo();
      else t.push(m);
      turns++;
      sound('turn');
      finished = false;
      if (!active && !solved(t.state)) {
        active = true;
        start = performance.now();
        elapsed = 0;
        turns = 1;
        help = true;
        data.games++;
      }
      finish();
      sync();
    };
    if (auto) {
      const running = algorithm;
      return action(() => algorithm === running && app.live());
    }
    queue.queue(action);
  }
  function runLabel() {
    if (!$('#run')) return;
    $('#run').outerHTML = icon(
      'run',
      algorithm?.playing ? 'Pause' : 'Play',
      algorithm?.playing ? 'Jeda rangkaian' : 'Jalankan rangkaian',
      'id="run"',
    );
  }
  async function run(replay = false) {
    if (busy || queue.busy || (algorithm?.moving && !algorithm?.playing)) return;
    if (algorithm?.playing && !replay) {
      algorithm.playing = false;
      runLabel();
      return;
    }
    const raw = $('#alg').value.trim();
    if (!raw) return feedback("Isi notasi terlebih dahulu, misalnya R U R' U'.");
    if (replay || algorithm?.raw !== raw || algorithm?.index === algorithm?.moves.length) {
      let moves;
      try {
        moves = parse(raw);
      } catch (e) {
        return feedback(e.message, 'error');
      }
      if (replay && algorithm?.raw !== raw && algorithm?.moving) view.cancel();
      if (replay && algorithm?.raw === raw) {
        view.cancel();
        t = new Timeline(algorithm.base);
        scrambleMoves = [];
        active = !solved(t.state);
        help = true;
        turns = 0;
        start = performance.now();
        elapsed = 0;
        finished = false;
        sync();
      }
      algorithm = { raw, moves, index: 0, base: t.state, playing: false };
    }
    const a = algorithm;
    if (a.moving) return;
    a.playing = true;
    runLabel();
    while (app.live() && a === algorithm && a.playing && a.index < a.moves.length) {
      a.moving = true;
      $('#algorithm').innerHTML = tokens(a.moves, a.index);
      const m = a.moves[a.index];
      view.guide(m);
      await wait(prefs.motion ? 290 / prefs.speed : 40);
      if (a !== algorithm || !app.live()) return;
      if (!a.playing) {
        a.moving = false;
        break;
      }
      await turn(m, true);
      if (a !== algorithm || !app.live()) return;
      a.index++;
      a.moving = false;
      $('#algorithm').innerHTML = tokens(a.moves, a.index);
    }
    if (a === algorithm) {
      a.playing = false;
      runLabel();
    }
  }
  async function assist(hint) {
    if (busy || queue.busy || algorithm?.playing || algorithm?.moving) return;
    if (solved(t.state)) return feedback('Kubus sudah selesai. Coba acak terlebih dahulu.');
    algorithm = null;
    const v = ++version;
    busy = true;
    feedback('Mencari solusi…');
    try {
      const moves = await solve(t.state);
      if (v !== version || !app.live()) return;
      help = true;
      data.hints++;
      saveGame();
      if (hint) {
        hintMove = moves[0];
        view.reset();
        view.guide(hintMove);
        feedback('');
        sync();
        return;
      }
      player = guide(app, {
        start: t.state,
        moves,
        back: 'Main Bebas',
        onEnd: () => {
          for (const m of moves) t.push(m);
          turns += moves.length;
          finish();
          saveGame();
        },
        onExit: render,
      });
      if (window.innerWidth > 760) window.scrollTo(0, 0);
    } catch (e) {
      if (v === version && app.live()) feedback(e.message, 'error');
    } finally {
      if (v === version) busy = false;
    }
  }
  async function mix() {
    if (busy || algorithm?.playing || algorithm?.moving || queue.busy) return;
    const v = ++version;
    busy = true;
    feedback('Membuat acakan…');
    try {
      const out = prefs.level === 4 ? await randomState() : scramble(prefs.level);
      if (!app.live() || v !== version) return;
      reset(out.state, out.moves);
    } catch (e) {
      if (app.live() && v === version) feedback(e.message, 'error');
    } finally {
      if (v === version) busy = false;
    }
  }
  render();
  return {
    action(a, b) {
      if (player && a !== 'info') return player.action(a, b);
      if (a === 'applyHint' && hintMove && !queue.busy) return turn(hintMove);
      if (a === 'turn') turn(b.dataset.move);
      if (['undo', 'redo'].includes(a)) turn(a);
      if (a === 'run' || a === 'replay') return run(a === 'replay');
      if (a === 'shuffle') return mix();
      if (a === 'reset') reset();
      if (a === 'retry' && scrambleMoves.length) reset(apply(SOLVED, scrambleMoves), scrambleMoves);
      if (a === 'save') {
        saveGame();
        toast('Posisi dan riwayat disimpan di perangkat ini.');
      }
      if (a === 'hint' || a === 'solve') return assist(a === 'hint');
      if (a === 'info')
        modal(
          'Cara bermain',
          `<ol><li>Tekan <b>Acak Rubik</b> untuk memulai.</li><li>Geser satu kotak ke kiri, kanan, atas, atau bawah. Geser di luar Rubik untuk melihat sisi lain.</li><li>Kalau bingung, tekan <b>Petunjuk</b>. Kamu bisa mencoba satu gerakan atau melihat solusi lengkap.</li></ol><details><summary>Untuk pemain lanjutan</summary><ul>
      <li>Gunakan tombol R, L, U, D, F, B atau keyboard. Tahan Shift untuk gerakan berlawanan. Angka 2 berarti setengah putaran.</li>
      <li>M, E, S memutar lapisan tengah. x, y, z memutar kubus. Rw atau r memutar dua lapisan kanan.</li>
      <li>Jumlah gerakan acak tidak selalu mencerminkan kesulitan atau panjang solusi terpendek. Mode Ahli memilih kondisi acak yang valid.</li>
      <li>Untuk hasil mandiri, mulai dengan Acak Rubik. Urungkan, rangkaian otomatis, petunjuk, dan solusi dihitung sebagai bantuan. Tombol ulang mengembalikan acakan awal.</li></ul></details>`,
        );
    },
    change(el) {
      if (player) return player.change(el);
      if (el.id === 'level') {
        prefs.level = Number(el.value);
        if (prefs.level === 4) warmup();
        save();
      }
    },
    key(e) {
      if (player) return player.key(e);
      if (e.key === 'Backspace') {
        e.preventDefault();
        turn('undo');
        return;
      }
      const m = keyMove(e);
      if (m) turn(m);
    },
    hide() {
      if (algorithm) {
        algorithm.playing = false;
        if (!player) runLabel();
      }
      player?.hide();
      saveGame();
    },
    destroy() {
      version++;
      algorithm = null;
      player?.destroy();
      saveGame();
    },
  };
}
