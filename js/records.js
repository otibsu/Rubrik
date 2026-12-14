import { fmtTime, metric } from './ui.js';
export const adjusted = (r) => (r.penalty === 'DNF' ? Infinity : r.ms + (r.penalty === '+2' ? 2000 : 0));
export const resultLabel = (n) => (n == null ? '—' : Number.isFinite(n) ? fmtTime(n) : 'DNF');
export function average(list, n) {
  if (list.length < n) return null;
  const times = list
    .slice(-n)
    .map(adjusted)
    .sort((a, b) => a - b)
    .slice(1, -1);
  return times.reduce((a, b) => a + b, 0) / (n - 2);
}
export const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
export const best = (list) => list.reduce((b, r) => Math.min(b, adjusted(r)), Infinity);
export const statsLine = (list) =>
  `<div class="grid3 tight">${metric('Terbaik', resultLabel(isFinite(best(list)) ? best(list) : null))}${metric('Ao5', resultLabel(average(list, 5)))}${metric('Ao12', resultLabel(average(list, 12)))}</div>`;
export function chart(list) {
  const arr = list
    .filter((x) => isFinite(adjusted(x)))
    .slice(-30)
    .map(adjusted);
  if (arr.length < 2) return '<div class="note">Grafik muncul setelah dua catatan waktu yang sah.</div>';
  const lo = Math.min(...arr),
    hi = Math.max(...arr),
    span = hi - lo || 1;
  const pts = arr.map((ms, i) => [10 + (580 * i) / (arr.length - 1), 137 - (116 * (ms - lo)) / span]);
  return `<div class="between small muted"><span>Paling lambat ${fmtTime(hi)}</span><span>Tercepat ${fmtTime(lo)}</span></div>
    <svg class="chart" viewBox="0 0 600 155" role="img" aria-label="Waktu dari catatan terlama ke terbaru">
    ${[22, 60, 99, 137].map((y) => `<path d="M10 ${y}H590" stroke="var(--edge)" stroke-dasharray="4 4"/>`).join('')}
    <path d="M10 147 L${pts.join(' ')} L590 147Z" fill="var(--tint)"/>
    <polyline points="${pts.join(' ')}" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linejoin="round"/>
    ${pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="5" stroke="var(--surface)" stroke-width="2" fill="var(--accent)"><title>${fmtTime(arr[i])}</title></circle>`).join('')}</svg>
    <small>${arr.length} hasil terakhir, dari terlama ke terbaru. Semakin rendah, semakin cepat.</small>`;
}
export const modeName = {
  fisik: 'Fisik',
  virtual: 'Virtual',
  simulasi: 'Simulasi',
  solver: 'Panduan',
  tantangan: 'Tantangan',
};
export function table(list, edit = false) {
  if (!list.length) return '<div class="note">Belum ada catatan waktu.</div>';
  return `<div class="scroll" style="max-height:390px"><table><thead><tr><th>Tanggal</th><th>Mode</th><th>Waktu</th><th>${edit ? 'Penalti' : 'Gerakan'}</th></tr></thead><tbody>
   ${list
     .slice()
     .reverse()
     .map(
       (
         r,
         i,
       ) => `<tr><td>${new Date(r.at).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</td>
   <td>${modeName[r.mode]}${r.help ? ' · dibantu' : ''}</td><td class="time">${resultLabel(adjusted(r))}${r.penalty === '+2' ? ' (+2)' : ''}</td><td>
   ${edit ? `<select aria-label="Penalti catatan ${list.length - i}" data-result="${list.length - i - 1}">${['ok', '+2', 'DNF'].map((p) => `<option value="${p}" ${p === r.penalty ? 'selected' : ''}>${p === 'ok' ? 'Tanpa' : p}</option>`).join('')}</select>` : r.moves || '—'}</td></tr>`,
     )
     .join('')}</tbody></table></div>`;
}
