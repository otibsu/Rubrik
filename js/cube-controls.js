import { axes, fromDrag } from './cube-engine.js';
// A second pointer always takes over as a camera gesture, even if the first hit a tile.
export function bindControls(canvas, view) {
  const active = new Map();
  let origin,
    hit,
    dist = 0,
    consumed = false,
    dual = false;
  const xy = (e) => [e.clientX, e.clientY];
  const gap = () => {
    const [a, b] = active.values();
    return Math.hypot(a[0] - b[0], a[1] - b[1]);
  };
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    view.touch();
    active.set(e.pointerId, xy(e));
    if (active.size > 1) {
      dual = true;
      dist = gap();
      hit = null;
      consumed = true;
      return;
    }
    dual = false;
    consumed = false;
    origin = xy(e);
    hit = view.pick(...origin);
    if (view.mode === 'orbit') hit = null;
    canvas.classList.add('dragging');
  });
  canvas.addEventListener('pointermove', (e) => {
    const prev = active.get(e.pointerId);
    if (!prev) return;
    const p = xy(e);
    active.set(e.pointerId, p);
    const dx = p[0] - prev[0],
      dy = p[1] - prev[1];
    if (active.size >= 2) {
      const d = gap();
      if (dist > 1 && d > 1) view.zoom(d / dist);
      dist = d;
      view.orbit(dx / 2, dy / 2);
      return;
    }
    if (dual) return;
    if (!hit) {
      view.orbit(dx, dy);
      return;
    }
    if (consumed) return;
    const x = p[0] - origin[0],
      y = p[1] - origin[1];
    if (Math.hypot(x, y) < (e.pointerType === 'touch' ? 14 : 9)) return;
    consumed = true;
    if (view.mode !== 'play') {
      hit = null;
      view.orbit(dx, dy);
      return;
    }
    const { p: pos, n } = hit;
    const tangent = axes
      .filter((a, k) => n[k] === 0)
      .map((a) => {
        const [vx, vy] = view.direction(pos, a);
        return { a, score: (vx * x + vy * y) / (Math.hypot(vx, vy) || 1) };
      })
      .sort((a, b) => Math.abs(b.score) - Math.abs(a.score))[0];
    view.onTurn?.(
      fromDrag(
        pos,
        n,
        tangent.a.map((v) => v * Math.sign(tangent.score || 1)),
      ),
    );
  });
  const end = (e) => {
    if (!active.has(e.pointerId)) return;
    active.delete(e.pointerId);
    if (!dual && !consumed && hit && view.mode === 'edit' && e.type === 'pointerup')
      view.onPaint?.(hit.i);
    if (!active.size) {
      canvas.classList.remove('dragging');
      hit = null;
    }
  };
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture'])
    canvas.addEventListener(ev, end);
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (view.mode === 'orbit' && !e.ctrlKey) return;
      e.preventDefault();
      view.touch();
      view.zoom(Math.exp(-e.deltaY * 0.001));
    },
    { passive: false },
  );
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
}
