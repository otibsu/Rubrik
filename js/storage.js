import { validate } from './cube-validator.js';
import { parse } from './cube-engine.js';
const key = 'rubikpro-v1';
export function day(d = new Date()) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}
export function initial() {
  return {
    version: 1,
    settings: {
      theme: 'light',
      symbols: false,
      quality: 'auto',
      motion: !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
      volume: 30,
      sound: true,
      vibrate: false,
      speed: 1,
      inspection: false,
      level: 0,
    },
    lessons: [],
    challenges: [],
    runs: [],
    games: 0,
    hints: 0,
    practice: 0,
    days: [],
    saved: null,
    editor: null,
    calibration: {},
  };
}
export function validateBackup(d) {
  const bad = () => {
    throw Error('Cadangan tidak valid atau berasal dari versi lain.');
  };
  if (!d || d.version !== 1 || !d.settings) bad();
  const o = initial();
  const int = (x) => Number.isSafeInteger(x) && x >= 0;
  for (const k of ['games', 'hints', 'practice']) if (!int(d[k])) bad();
  if (
    !['dark', 'light'].includes(d.settings.theme) ||
    !['low', 'medium', 'high', 'auto'].includes(d.settings.quality)
  )
    bad();
  for (const k in o.settings) if (typeof d.settings[k] !== typeof o.settings[k]) bad();
  if (
    ![0.25, 0.5, 1, 1.5, 2, 3].includes(d.settings.speed) ||
    !int(d.settings.level) ||
    d.settings.level > 4 ||
    !int(d.settings.volume) ||
    d.settings.volume > 100
  )
    bad();
  for (const k of ['lessons', 'challenges', 'runs', 'days']) if (!Array.isArray(d[k])) bad();
  if (d.days.some((k) => !/^\d{4}-\d\d-\d\d$/.test(k)) || d.lessons.some((k) => !int(k) || k >= 16))
    bad();
  if (d.challenges.some((k) => typeof k !== 'string' || !/^\d{4}-\d\d-\d\d-[0-6]$/.test(k))) bad();
  for (const r of d.runs) {
    if (
      !int(r.at) ||
      r.at > 8640000000000000 ||
      !int(r.ms) ||
      !int(r.moves) ||
      typeof r.help !== 'boolean' ||
      !['fisik', 'virtual', 'simulasi', 'solver', 'tantangan'].includes(r.mode) ||
      !['ok', '+2', 'DNF'].includes(r.penalty)
    )
      bad();
  }
  if (d.saved) {
    const s = d.saved;
    if (
      !validate(s.start).ok ||
      !Array.isArray(s.moves) ||
      !Array.isArray(s.scramble) ||
      !int(s.cursor) ||
      s.cursor > s.moves.length ||
      !int(s.elapsed) ||
      !int(s.turns)
    )
      bad();
    for (const m of [...s.moves, ...s.scramble]) if (typeof m !== 'string' || parse(m)[0] !== m) bad();
    for (const k of ['active', 'help', 'finished']) if (typeof s[k] !== 'boolean') bad();
  }
  if (d.editor !== null && (typeof d.editor !== 'string' || !/^([URFDLB.]{9}){6}$/.test(d.editor)))
    bad();
  if (
    !d.calibration ||
    Object.keys(d.calibration).some(
      (k) =>
        !/^[URFDLB]$/.test(k) ||
        !Array.isArray(d.calibration[k]) ||
        d.calibration[k].length !== 3 ||
        !d.calibration[k].every(Number.isFinite),
    )
  )
    bad();
  return d;
}
function read() {
  if (typeof document === 'undefined') return initial();
  try {
    const raw = localStorage.getItem(key);
    if (raw) return validateBackup(JSON.parse(raw));
  } catch {
    setTimeout(() => document.dispatchEvent(new Event('storagefail')), 800);
  }
  return initial();
}
export const data = read();
export const prefs = data.settings;
export function save() {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    document.dispatchEvent(new Event('storagefail'));
  }
}
export function restore(value) {
  const checked = validateBackup(value);
  localStorage.setItem(key, JSON.stringify(checked));
}
export function activeDay() {
  if (!data.days.includes(day())) data.days.push(day());
}
export function record(mode, ms, moves = 0, help = false, penalty = 'ok') {
  const item = { mode, ms: Math.round(ms), moves, help, penalty, at: Date.now() };
  data.runs.push(item);
  activeDay();
  save();
  return item;
}
export function xp() {
  return (
    data.lessons.length * 35 +
    data.challenges.length * 50 +
    data.runs.filter(
      (x) => x.penalty !== 'DNF' && !x.help && x.mode !== 'fisik' && x.mode !== 'tantangan',
    ).length *
      10
  );
}
export function streak() {
  const days = new Set(data.days);
  let count = 0;
  const now = new Date();
  if (!days.has(day(now))) now.setDate(now.getDate() - 1);
  while (days.has(day(now))) {
    count++;
    now.setDate(now.getDate() - 1);
  }
  return count;
}
export function level() {
  const score = xp(),
    limits = [0, 50, 140, 260, 450, 700, 1000],
    n = limits.filter((l) => l <= score).length - 1;
  return {
    name: ['Pemula', 'Penjelajah', 'Pemecah', 'Terampil', 'Ahli', 'Master', 'Grandmaster'][n],
    score,
    next: limits[n + 1],
  };
}
