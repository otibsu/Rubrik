import { order, firstOpen, missing, stepTemplate, updateStep } from './face-steps.js';
import {
  BLANK,
  FACES,
  SOLVED,
  apply,
  labels,
  names,
  paint,
  palette,
  solved,
  Timeline,
} from './cube-engine.js';
import { validate } from './cube-validator.js';
import { data, prefs, save, record } from './storage.js';
import { solve, warmup } from './cube-solver.js';
import { guide } from './guide.js';
import { scanner } from './camera-scanner.js';
import {
  $,
  btn,
  icon,
  workspace,
  net,
  faceGrid,
  feedback,
  toast,
  orientation,
  modal,
  opt,
} from './ui.js';
export function page(app) {
  const { view } = app;
  let state = data.editor || BLANK,
    color = 'U',
    mode = 'step',
    cam,
    player,
    history = [],
    marks = [],
    focus = 'F',
    displayedFace = null,
    serial = 0;
  warmup();
  function paletteHTML(allowErase = true) {
    return `<div class="swatches">${[...FACES]
      .map(
        (
          f,
        ) => `<button data-act="color" data-color="${f}" title="${names[f]}" aria-label="${names[f]}" aria-pressed="${f === color}" class="${f === color ? 'selected' : ''}">
      <i style="--tile:${palette[f]}"></i>${prefs.symbols ? names[f][0].toUpperCase() + ' ' : ''}${allowErase ? state.split(f).length - 1 + '/9' : names[f][0].toUpperCase()}</button>`,
      )
      .join('')}</div>`;
  }
  function update() {
    view.set(state, marks);
    data.editor = state;
    save();
    $('#status').textContent = 54 - state.split('.').length + 1 + ' / 54 bidang';
    if (cam) return;
    if (mode === 'step') {
      if (displayedFace !== focus) {
        displayedFace = focus;
        view.yaw = ({ F: 0, R: Math.PI / 2, B: Math.PI, L: -Math.PI / 2 }[focus] ?? 0) + 0.31;
        view.pitch = { U: 1.33, D: -1.33 }[focus] ?? 0.26;
        view.updateCamera();
      }
      updateStep($, state, focus, color, marks);
      $('#eraser').classList.toggle('on', color === '.');
      $('#undoPaint').disabled = !history.length;
      return;
    }
    $('#palette').innerHTML = paletteHTML();
    $('#selection').textContent = color === '.' ? 'Penghapus' : 'Warna ' + names[color];
    $('#eraser').classList.toggle('on', color === '.');
    $('#undoPaint').disabled = !history.length;
    const compact = matchMedia('(pointer: coarse), (max-width:1120px)').matches;
    $('#net').innerHTML = net(state, marks, true, compact ? focus : null);
    if (compact && mode === 'net') $('#single').open = true;
    $('#faceFocus').value = focus;
    $('#enlarged').innerHTML = faceGrid(state, focus, marks);
    $('#topRef').textContent =
      'Tepi atas berbatasan dengan pusat ' + names[{ U: 'B', D: 'F' }[focus] || 'U'] + '.';
  }
  function commit(s) {
    if (state === s) return;
    history.push(state);
    if (history.length > 150) history.shift();
    state = s;
    marks = [];
    serial++;
    feedback('');
    update();
  }
  function applyPaint(i) {
    if (cam || player) return;
    if (i % 9 === 4) return toast('Warna pusat menjadi acuan tetap.');
    commit(paint(state, i, color));
  }
  function editor(next = mode) {
    serial++;
    mode = next;
    cam?.destroy();
    cam = null;
    player = null;
    marks = [];
    if (mode === 'step') {
      displayedFace = null;
      focus = firstOpen(state) || 'F';
      color = focus;
    }
    const method = `<div class="between method"><label for="method">Cara isi</label><select id="method">${opt(
      [
        ['step', 'Per sisi'],
        ['camera', 'Kamera'],
        ['net', 'Jaring 2D'],
        ['three', 'Rubik 3D'],
      ],
      mode,
    )}</select></div>`;
    const more = `<details class="fold"><summary>Pilihan lain</summary><div class="grid2 tight">${btn('sample', 'Coba contoh', 'Shuffle') + btn('clear', 'Kosongkan', 'Eraser') + btn('check', 'Cek warna', 'CircleCheck') + (data.saved ? btn('fromGame', 'Dari permainan', 'Gamepad2') : '')}</div></details>`;
    workspace(
      'Bantu Susun',
      `<div id="feedback" role="status"></div>
      ${
        mode === 'camera'
          ? '<div id="scanner"></div>'
          : mode === 'step'
            ? stepTemplate() + more
            : `
       <div class="between"><b id="selection"></b><div class="inline tight">${icon('undoPaint', 'Undo2', 'Urungkan warna', 'id="undoPaint"')}${icon('erase', 'Eraser', 'Hapus warna', 'id="eraser"')}</div></div>
       <div id="palette"></div>
       <div id="net" aria-label="Jaring enam sisi" ${mode === 'net' ? '' : 'hidden'}></div>
       <div class="note" ${mode === 'three' ? '' : 'hidden'}>Pilih warna, lalu ketuk kotak pada Rubik. Geser untuk melihat sisi lain.</div>
       <details id="single"><summary>Perbesar satu sisi</summary><div class="col"><select aria-label="Perbesar sisi" id="faceFocus">${opt(
         [...FACES].map((f) => [f, labels[f] + ' · ' + names[f]]),
         focus,
       )}</select>
       <div id="enlarged" style="width:min(100%,215px);margin:auto"></div><small id="topRef"></small></div></details>
       ${btn('solve', 'Cari solusi', 'Sparkles', 'primary', 'id="solve"')}${more}`
      }`,
      `<div class="inline tight">${method}${icon('how', 'CircleHelp', 'Cara mengisi')}</div>`,
      'Warna Rubik',
      mode === 'step' ? 'Lihat hasil warnamu di sini' : 'Ketuk untuk mewarnai · Geser untuk melihat',
    );
    $('.work').classList.toggle('byFace', mode === 'step' || mode === 'camera');

    view.mount($('#viewport'), ['camera', 'step'].includes(mode) ? 'guide' : 'edit', prefs);
    view.onPaint = applyPaint;
    if (!['step', 'camera'].includes(mode))
      $('#extra').innerHTML =
        `<div class="note col tight">${orientation(SOLVED)}<span>Pertahankan posisi pusat ini saat mengisi warna. U di atas, F di depan.</span></div>`;
    if (mode === 'camera') {
      if (color === '.') color = 'U';
      cam = scanner(app, {
        paletteHTML,
        manual: () => editor('step'),
        commit: (f, v) => {
          const i = FACES.indexOf(f) * 9;
          commit(state.slice(0, i) + v + state.slice(i + 9));
        },
        setColor: (c) => (color = c),
        getColor: () => color,
      });
    }
    update();
  }
  async function check(solveIt) {
    const check = validate(state);
    marks = check.indices;
    if (mode === 'step' && marks.length && !marks.some((i) => FACES[Math.floor(i / 9)] === focus))
      focus = FACES[Math.floor(marks[0] / 9)];
    update();
    if (!check.ok) {
      feedback(check.message, 'error');
      $('#feedback').scrollIntoView({ block: 'nearest' });
      return;
    }
    if (solved(state)) {
      feedback('Keenam sisi sudah selesai.', 'success');
      $('#feedback').scrollIntoView({ block: 'nearest' });
      return;
    }
    if (!solveIt) {
      feedback(check.message, 'success');
      $('#feedback').scrollIntoView({ block: 'nearest' });
      return;
    }
    const k = ++serial;
    const button = $('#solve');
    button.disabled = true;
    feedback('Menghitung dan memeriksa solusi…');
    try {
      const moves = await solve(state);
      if (k !== serial || !app.live()) return;
      const started = performance.now();
      data.games++;
      save();
      $('.work').classList.remove('byFace');
      $('.method').hidden = true;
      view.resize();
      player = guide(app, {
        start: state,
        moves,
        back: 'Edit warna',
        onEnd: () => record('solver', performance.now() - started, moves.length, true),
        onExit: () => editor(),
      });
      if (window.innerWidth > 760) window.scrollTo(0, 0);
    } catch (e) {
      if (k === serial && app.live()) feedback(e.message, 'error');
    } finally {
      button.disabled = false;
    }
  }
  editor();
  return {
    action(a, b) {
      if (player && a !== 'how') return player.action(a, b);
      if (a === 'previousFace' || a === 'nextFace') {
        if (a === 'nextFace' && missing(state, focus)) {
          const n = missing(state, focus);
          return feedback('Isi ' + n + ' kotak kosong lagi di sisi ini, ya.');
        }
        focus =
          (a === 'previousFace' ? order[order.indexOf(focus) - 1] : firstOpen(state, focus)) || 'F';
        color = focus;
        feedback('');
        update();
        $('#faceTitle').scrollIntoView({ block: 'nearest' });
        return;
      }
      if (a === 'how')
        return modal(
          'Cara mengisi warna',
          `<ol>
      <li>Hadapkan pusat hijau ke depan dengan putih di atas. Pusat kanan harus merah.</li>
      <li>Pilih warna, lalu isi kotak sesuai Rubik fisik. Pusat dikunci. Angka di bawah warna menunjukkan jumlah kotak terisi.</li>
      <li>Selesai mengisi satu sisi? Ketuk Sisi berikutnya. Putar seluruh Rubik, bukan hanya satu baris.</li>
      <li>Untuk pusat putih, letakkan biru di atas. Untuk pusat kuning, letakkan hijau di atas.</li>
      <li>Tekan Cari solusi. Gunakan tombol langkah atau pilih Otomatis untuk menjalankan panduan.</li></ol>`,
        );
      if (['net', 'three', 'camera'].includes(a)) return editor(a);
      if (cam) return cam.action(a, b);
      if (a === 'color') {
        color = b.dataset.color;
        update();
      }
      if (a === 'erase') {
        color = '.';
        update();
      }
      if (a === 'focus') {
        focus = b.dataset.side;
        $('#single').open = true;
        update();
        $('#enlarged').scrollIntoView({ block: 'nearest' });
        return;
      }
      if (a === 'paint') applyPaint(Number(b.dataset.idx));
      if (a === 'sample') {
        commit(apply(SOLVED, "R U R' U' F2 D L2"));
        feedback('Contoh siap. Tekan Cari solusi untuk melihat gerakannya.', 'success');
        $('#solve')?.scrollIntoView({ block: 'nearest' });
      }
      if (a === 'fromGame') {
        const s = data.saved,
          raw = new Timeline(s.start, s.moves, s.cursor).state;
        // Return the displayed centres to the editor's white-up, green-front orientation.
        const seen = new Set(),
          work = [raw];
        while (work.length) {
          const pos = work.shift();
          if (pos[4] === 'U' && pos[22] === 'F') {
            commit(pos);
            break;
          }
          if (!seen.has(pos)) {
            seen.add(pos);
            work.push(apply(pos, 'x'), apply(pos, 'y'));
          }
        }
      }
      if (a === 'clear') {
        if (mode === 'step') focus = color = 'F';
        commit(BLANK);
        update();
      }
      if (a === 'undoPaint' && history.length) {
        state = history.pop();
        serial++;
        marks = [];
        update();
        feedback('');
      }
      if (a === 'solve' || a === 'check') return check(a === 'solve');
    },
    change(el) {
      if (player) player.change(el);
      else if (el.id === 'method') editor(el.value);
      else if (cam) cam.change(el);
      else if (el.id === 'faceFocus') {
        focus = el.value;
        if (mode === 'step') color = focus;
        feedback('');
        update();
      }
    },
    key: (e) => player?.key(e),
    hide() {
      cam?.hide();
      player?.hide();
    },
    destroy() {
      serial++;
      cam?.destroy();
      player?.destroy();
    },
  };
}
