import { choices, cue, moveHint, turnKeys, progressOf } from './simple.js';
import { lessons } from './lessons.js';
import {
  main,
  head,
  ico,
  btn,
  link,
  $,
  workspace,
  tokens,
  keyboard,
  feedback,
  orientation,
  speed,
} from './ui.js';
import { data, prefs, activeDay, save } from './storage.js';
import {
  SOLVED,
  Timeline,
  apply,
  parse,
  inverse,
  solved,
  slots,
  centers,
  FACES,
} from './cube-engine.js';
import { guide } from './guide.js';
import { sound } from './audio.js';
// Project goals relative to the actual white centre. Works for all 24 cube orientations.
export function target(s, goal) {
  if (goal === 'solved' || goal === 'sequence') return solved(s);
  const basis = centers(s),
    n = slots[basis.indexOf('U') * 9 + 4].n;
  const correct = (slot) => s[slot.i] === basis[FACES.indexOf(slot.f)];
  return slots.every((slot) => {
    const h = slot.p.reduce((sum, a, j) => sum + a * n[j], 0);
    const edge = slot.p.filter(Boolean).length === 2;
    if (h === 1) return (goal === 'cross' && !edge) || correct(slot);
    if (['cross', 'first'].includes(goal)) return true;
    if (h === 0) return correct(slot);
    if (goal === 'second') return true;
    const top = slot.n.every((v, i) => v === -n[i]);
    if (goal === 'yellowCross') return !top || !edge || correct(slot);
    return !(top || (goal === 'corners' && !edge)) || correct(slot);
  });
}
export function keyMove(e) {
  if (!/^[urfdlbmesxyz]$/i.test(e.key)) return;
  return (
    ('xyz'.includes(e.key.toLowerCase()) ? e.key.toLowerCase() : e.key.toUpperCase()) +
    (e.shiftKey ? "'" : '')
  );
}
export function page(app, arg) {
  const idx = Number(arg) - 1,
    lesson = lessons[idx];
  if (!lesson) {
    const list = (lo, hi) =>
      `<div class="grid2">${lessons
        .slice(lo, hi)
        .map(({ title }, i) => {
          const n = i + lo,
            ok = data.lessons.includes(n);
          return `<a href="#belajar/${n + 1}" class="lesson"><div><small>Bab ${n + 1}${ok ? ' · Selesai' : ''}</small><b>${title}</b></div><span class="${ok ? 'green' : 'accent'}">${ico(ok ? 'CircleCheck' : 'CirclePlay', 25)}</span></a>`;
        })
        .join('')}</div>`;
    const next = lessons.findIndex((_, i) => !data.lessons.includes(i));
    main(
      head(
        'Belajar dari Nol',
        link(
          'belajar/' + (next < 0 ? 1 : next + 1),
          data.lessons.length ? 'Lanjut belajar' : 'Mulai belajar',
          'Play',
          'primary',
        ),
      ) +
        `<div class="col">
     <div class="panel col"><div class="between"><h2>Progres belajar</h2><b>${data.lessons.length} / 16 bab</b></div><progress value="${data.lessons.length}" max="16"></progress></div>
     <h2>Kenalan dengan Rubik</h2>${list(0, 3)}<details class="fold" ${next >= 3 && next < 11 ? 'open' : ''}><summary>Susun lapis demi lapis · Bab 4–11</summary>${list(3, 11)}</details><details class="fold" ${next >= 11 ? 'open' : ''}><summary>Teknik lanjutan · Bab 12–16</summary>${list(11, 16)}</details></div>`,
    );
    return {};
  }
  const { view, queue } = app,
    start = apply(SOLVED, lesson.setup),
    moves = parse(lesson.alg);
  let t, demo, done;
  const free = idx === 10;
  function render(keep = false) {
    queue.cancel();
    demo = null;
    if (!keep) t = new Timeline(start);
    done = false;
    workspace(
      ['Putaran pertama', 'Cocokkan warna'][idx] || lesson.title,
      `<div id="progress" aria-live="polite"></div>
      <div id="feedback" role="status"></div>
      <div id="answers"></div>
      <div id="nextLesson"></div>
      <div class="grid2 tight" id="learnTools">${btn('demo', 'Lihat contoh', 'CirclePlay')}${btn('undo', 'Urungkan', 'Undo2', '', 'id="undo"')}</div>
      <details class="fold"><summary>Pelajari bab ini</summary><div class="col"><b>${lesson.title}</b><p>${lesson.intro}</p><p>${lesson.task}</p>${orientation(start)}<ul>${lesson.notes.map((x) => '<li>' + x + '</li>').join('')}</ul>${tokens(moves)}</div></details>
      ${turnKeys(keyboard())}
      <div class="between">${btn('restart', 'Ulangi', 'Repeat', 'ghost')}<label class="inline small">Kecepatan ${speed()}</label></div>`,
      link('belajar', 'Semua bab', 'List'),
      'Bab ' + (idx + 1),
      free ? 'Geser kotak untuk memutar' : 'Geser Rubik atau pilih tombol arah',
    );
    view.mount($('#viewport'), 'play', prefs);
    view.onTurn = turn;
    update();
  }
  function update() {
    view.set(t.state);
    const progress = progressOf(moves, t.moves.slice(0, t.cursor));
    done =
      lesson.goal === 'sequence'
        ? progress.aligned && progress.index === moves.length
        : target(t.state, lesson.goal);
    const next = progress.aligned && !free && !done ? progress.next : null;
    $('#status').textContent = done
      ? 'Berhasil'
      : 'Bab ' +
        (idx + 1) +
        (next
          ? ' · Langkah ' + (progress.index + 1) + '/' + moves.length
          : ' · ' + t.cursor + ' gerakan');
    $('#progress').innerHTML = next
      ? moveHint(next, t.state, idx >= 2) +
        (moves.length > 1
          ? `<progress aria-label="Langkah selesai" max="${moves.length}" value="${progress.index}"></progress>`
          : '')
      : '';
    $('#answers').innerHTML = next ? choices(next) : '';
    $('#nextLesson').innerHTML = '';
    document.querySelectorAll('.tiles button').forEach((button) => (button.disabled = done));
    $('#undo').hidden = !t.cursor || done;
    $('#learnTools').hidden = done;
    $('#viewHint').textContent = done
      ? 'Bagus sekali!'
      : next
        ? 'Geser Rubik atau pilih tombol arah'
        : 'Geser kotak untuk memutar';
    view.guide(next);
    feedback(next && progress.partial ? 'Sekali lagi ke arah yang sama.' : '');
    if (done) {
      const award = !data.lessons.includes(idx);
      if (award) data.lessons.push(idx);
      activeDay();
      save();
      sound(award ? 'level' : 'win');
      $('#progress').innerHTML =
        `<div class="reward"><img src="./assets/icons/star.webp" alt=""><div><h2>Kamu berhasil!</h2><p>Bab ${idx + 1} selesai${award ? ' · +35 XP' : ''}</p></div></div>`;
      $('#nextLesson').innerHTML = link(
        idx === 15 ? 'belajar' : 'belajar/' + (idx + 2),
        idx === 15 ? 'Lihat progres' : 'Bab berikutnya',
        'BookOpen',
        'primary full',
      );
      $('.stage').classList.add('win');
    } else if (!next) {
      feedback(
        free
          ? 'Susun keenam sisi sampai tiap sisi punya satu warna.'
          : 'Gerakanmu berbeda. Tekan Urungkan untuk kembali ke contoh.',
      );
    }
  }
  function turn(m, answer = false) {
    if (demo || done || queue.busy) return;
    const expected = progressOf(moves, t.moves.slice(0, t.cursor)).next,
      undo = m === 'undo';
    if (undo && !t.cursor) return;
    if (!undo && (answer || lesson.goal === 'sequence') && m !== expected) {
      feedback('Coba lagi, ya. ' + cue(expected).text);
      view.reset();
      view.guide(expected);
      return;
    }
    queue.queue(async (valid) => {
      view.guide();
      await view.spin(undo ? inverse(t.moves[t.cursor - 1]) : m, prefs.motion ? 360 / prefs.speed : 20);
      if (!valid()) return;
      undo ? t.undo() : t.push(m);
      sound('turn');
      update();
    });
  }

  render();
  return {
    action(a, b) {
      if (demo) return demo.action(a, b);
      if (a === 'answer') return turn(b.dataset.move, true);
      if (a === 'turn') turn(b.dataset.move);
      if (a === 'undo') turn(a);
      if (a === 'restart') render();
      if (a === 'demo')
        demo = guide(app, {
          start,
          moves,
          title: 'Contoh gerakan',
          finish: 'Contoh selesai',
          back: 'Coba sendiri',
          auto: true,
          onExit: () => render(true),
        });
    },
    change: (e) => demo?.change(e),
    key(e) {
      if (demo) return demo.key(e);
      const m = keyMove(e);
      if (m) turn(m);
    },
    hide: () => demo?.hide(),
    destroy: () => demo?.destroy(),
  };
}
