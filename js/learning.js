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
  instruction,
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
     <h2>Dasar dan lapis demi lapis</h2>${list(0, 11)}<h2>Teknik lanjutan · CFOP</h2>${list(11, 16)}</div>`,
    );
    return {};
  }
  const { view, queue } = app,
    start = apply(SOLVED, lesson.setup),
    moves = parse(lesson.alg);
  let t, demo, done;
  function render() {
    queue.cancel();
    demo = null;
    t = new Timeline(start);
    done = false;
    workspace(
      lesson.title,
      `<div class="between"><b>Bab ${idx + 1} dari 16</b><span class="badge">${idx < 11 ? 'Dasar' : 'Lanjutan'}</span></div>
      <p>${lesson.intro}</p><b>${lesson.task}</b>${orientation(start)}
      <div class="grid2 tight">${btn('demo', 'Lihat contoh', 'Play', 'primary')}${btn('restart', 'Ulangi latihan', 'RotateCcw')}</div>
      <div id="feedback"></div><div id="progress"></div>
      ${keyboard()}<div class="between">${btn('undo', 'Urungkan', 'Undo2')}${speed()}</div>
      <details><summary>Petunjuk praktik</summary><ul>${lesson.notes.map((x) => '<li>' + x + '</li>').join('')}</ul>${idx === 10 ? tokens(moves) : ''}</details>
      <div id="nextLesson"></div>`,
      link('belajar', 'Semua bab', 'List'),
      'Praktik',
    );
    view.mount($('#viewport'), 'play', prefs);
    view.onTurn = turn;
    update();
  }
  function update() {
    view.set(t.state);
    const hit = t.moves.slice(0, t.cursor).every((m, i) => m === moves[i]);
    done = lesson.goal === 'sequence' ? hit && t.cursor === moves.length : target(t.state, lesson.goal);
    $('#status').textContent = done ? 'Berhasil' : t.cursor + ' gerakan';
    $('#progress').innerHTML =
      idx === 10 ? tokens(t.moves.slice(0, t.cursor)) : tokens(moves, hit ? t.cursor : -1);
    $('#nextLesson').innerHTML = '';
    document.querySelectorAll('.tiles button').forEach((button) => {
      button.disabled = done;
    });
    $('[data-act=undo]').disabled = !t.cursor || done;
    if (done) {
      const award = !data.lessons.includes(idx);
      if (award) data.lessons.push(idx);
      activeDay();
      save();
      sound(award ? 'level' : 'win');
      feedback('Target tercapai!' + (award ? ' Kamu mendapat 35 XP.' : ''), 'success');
      $('#nextLesson').innerHTML = link(
        idx === 15 ? 'belajar' : 'belajar/' + (idx + 2),
        idx === 15 ? 'Lihat progres' : 'Bab berikutnya',
        'BookOpen',
        'primary full',
      );
      view.guide();
      $('.stage').classList.add('win');
    } else {
      const next = hit && idx !== 10 ? moves[t.cursor] : null;
      view.guide(next);
      feedback(
        next
          ? instruction(next)
          : idx === 10
            ? 'Periksa warna keenam sisi sebelum memutar.'
            : 'Putaran berbeda dari contoh. Coba urungkan atau ulangi latihan.',
        !hit && idx !== 10 ? 'error' : '',
      );
    }
  }
  function turn(m) {
    if (demo || done) return;
    queue.queue(async (valid) => {
      if (done) return;
      const undo = m === 'undo';
      if (undo && !t.cursor) return;
      await view.spin(undo ? inverse(t.moves[t.cursor - 1]) : m, prefs.motion ? 295 / prefs.speed : 20);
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
          onExit: render,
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
