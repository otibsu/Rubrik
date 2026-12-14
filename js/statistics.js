import { main, head, link, ico, metric } from './ui.js';
import { data, streak, level } from './storage.js';
import { adjusted, chart, mean, best, table, resultLabel } from './records.js';
export function page() {
  const rank = level(),
    finished = data.runs.filter((r) => r.penalty !== 'DNF');
  const manual = finished.filter((r) => !r.help),
    assisted = finished.length - manual.length;
  const turns = manual.filter((r) => r.moves > 0).map((r) => r.moves);
  const h = Math.floor(data.practice / 3600000),
    m = Math.floor(data.practice / 60000) % 60;
  const badges = [
    ['Tuntas perdana', manual.length > 0],
    ['Rajin berlatih', streak() >= 3],
    ['Mahir dasar', Array.from({ length: 11 }, (_, i) => i).every((i) => data.lessons.includes(i))],
    ['Juara misi', data.challenges.length > 0],
    [
      'Di bawah semenit',
      manual.some((r) => ['fisik', 'virtual'].includes(r.mode) && adjusted(r) < 60000),
    ],
    ['Lulus semua bab', data.lessons.length === 16],
  ];
  main(
    head('Statistik', link('pengaturan', 'Kelola data', 'Settings')) +
      `<div class="col">
    <div class="card col"><div class="between"><h2 class="inline">${ico('Award', 27)} ${rank.name}</h2><b class="accent">${rank.score} XP</b></div>
      <progress value="${rank.score}" max="${rank.next || rank.score || 1}"></progress>
      <div class="between small"><span class="inline gold">${ico('Flame', 18)} ${streak()} hari beruntun</span><span class="muted">${rank.next ? rank.next - rank.score + ' XP lagi ke level berikutnya' : 'Level tertinggi'}</span></div></div>
    <div class="grid4">${metric('Permainan dimulai', data.games)}${metric('Rubik selesai', finished.length)}${metric('Mandiri', manual.length)}${metric('Dengan bantuan', assisted)}
    ${metric('Tercepat mandiri', resultLabel(manual.length ? best(manual) : null))}${metric('Rata-rata mandiri', resultLabel(mean(manual.map(adjusted))))}${metric('Gerakan rata-rata', turns.length ? mean(turns).toFixed(1) : '—')}${metric('Bantuan simulasi', data.hints)}
    ${metric('Waktu latihan', h + ' j ' + m + ' m')}${metric('Bab selesai', data.lessons.length + ' / 16')}${metric('Misi berhadiah', data.challenges.length)}${metric('Lencana', badges.filter((x) => x[1]).length + ' / 6')}</div>
    <div class="grid2"><div class="panel col"><h2>Waktu mandiri</h2>${chart(manual)}</div><div class="panel col"><h2>Lencana</h2>
    <div class="row">${badges.map(([text, ok]) => `<span class="chip ${ok ? 'gold' : ''}">${ico(ok ? 'Medal' : 'Lock', 17)}${text}</span>`).join('')}</div>
    <small>Lencana diberikan untuk penyelesaian mandiri, tiga hari beruntun, latihan, misi, dan waktu timer. Tiap bab baru memberi 35 XP, misi pertama per jenis per hari 50 XP, dan penyelesaian virtual mandiri di luar misi 10 XP.</small></div></div>
    <section class="panel col"><h2>Riwayat penyelesaian</h2>${table(data.runs)}
    <small>Waktu mandiri mencakup catatan fisik, virtual, simulasi, dan misi menyelesaikan kubus. Rata-rata gerakan mengecualikan Rubik fisik. DNF tidak masuk hasil selesai. Waktu latihan menghitung waktu saat ruang praktik terbuka di layar.</small></section>
  </div>`,
  );
}
