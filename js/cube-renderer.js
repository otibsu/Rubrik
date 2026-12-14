import * as T from '../vendor/three.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';
import { palette, slots, axes, describe, SOLVED } from './cube-engine.js';
import { bindControls } from './cube-controls.js';
const v = (a) => new T.Vector3(...a),
  Z = v([0, 0, 1]);
const clamp = (x, lo, hi) => Math.max(lo, Math.min(x, hi));
const symbols = { U: 'P', B: 'B', D: 'K', F: 'H', R: 'M', L: 'O', '.': '·' };
function stickerGeometry() {
  const s = new T.Shape(),
    a = 0.429,
    r = 0.104;
  s.moveTo(-a + r, -a);
  s.lineTo(a - r, -a);
  s.quadraticCurveTo(a, -a, a, -a + r);
  s.lineTo(a, a - r);
  s.quadraticCurveTo(a, a, a - r, a);
  s.lineTo(-a + r, a);
  s.quadraticCurveTo(-a, a, -a, a - r);
  s.lineTo(-a, -a + r);
  s.quadraticCurveTo(-a, -a, -a + r, -a);
  const g = new T.ExtrudeGeometry(s, {
    depth: 0.009,
    bevelThickness: 0.018,
    bevelSize: 0.021,
    bevelSegments: 3,
    curveSegments: 5,
  });
  const uv = g.attributes.uv,
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) + 0.5, p.getY(i) + 0.5);
  return g;
}
function finish(f, symbol) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const a = c.getContext('2d');
  a.fillStyle = palette[f];
  a.fillRect(0, 0, 128, 128);
  const g = a.createLinearGradient(20, 0, 100, 128);
  g.addColorStop(0, '#ffffff32');
  g.addColorStop(0.45, '#ffffff02');
  g.addColorStop(1, '#080f241e');
  a.fillStyle = g;
  a.fillRect(0, 0, 128, 128);
  if (symbol) {
    a.fillStyle = 'BR.'.includes(f) ? 'white' : '#09172c';
    a.font = 'bold 48px sans-serif';
    a.textAlign = 'center';
    a.fillText(symbols[f], 64, 82);
  }
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return new T.MeshPhongMaterial({
    map,
    shininess: 68,
    specular: 0x47474a,
    emissive: palette[f],
    emissiveIntensity: 0.095,
  });
}
export class CubeView {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.setAttribute('aria-label', 'Kubus 3D interaktif');
    this.scene = new T.Scene();
    this.camera = new T.PerspectiveCamera(23, 1, 0.1, 80);
    this.root = new T.Group();
    this.scene.add(this.root);
    this.ray = new T.Raycaster();
    this.blocks = new Map();
    this.tiles = [];
    this.materials = {};
    this.opts = {};
    this.state = SOLVED;
    this.mode = 'orbit';
    this.marks = [];
    this.zoomFactor = 1;
    let gl;
    try {
      gl = this.canvas.getContext('webgl2', {
        alpha: true,
        antialias: true,
        powerPreference: 'low-power',
      });
    } catch {}
    if (gl) {
      this.webgl = new T.WebGLRenderer({
        canvas: this.canvas,
        context: gl,
        alpha: true,
        antialias: true,
      });
      this.webgl.setClearColor(0, 0);
    } else this.ctx = this.canvas.getContext('2d');
    const plastic = new T.MeshPhongMaterial({ color: 0x10131c, shininess: 53, specular: 0x41455c });
    const body = new RoundedBoxGeometry(0.988, 0.988, 0.988, 3, 0.105);
    const geo = stickerGeometry();
    for (const slot of slots) {
      const { p, n, i } = slot;
      let block = this.blocks.get(p.join());
      if (!block) {
        block = new T.Mesh(body, plastic);
        block.position.fromArray(p);
        block.userData.p = p;
        this.root.add(block);
        this.blocks.set(p.join(), block);
      }
      const tile = new T.Mesh(geo, plastic);
      tile.userData.slot = slot;
      tile.position.copy(v(n)).multiplyScalar(0.495);
      tile.quaternion.setFromUnitVectors(Z, v(n));
      if (n[2] === -1) tile.rotation.set(0, Math.PI, 0);
      this.tiles[i] = tile;
      block.add(tile);
    }
    this.scene.add(new T.HemisphereLight(0xf5f8ff, 0xe2e6ff, 1.95));
    for (const [a, color, k] of [
      [[3, 7, 4], 0xfffaff, 1.56],
      [[-4, 2, 5], 0xe7eeff, 1.05],
      [[4, 2, -4], 0xb6d1ff, 0.94],
    ]) {
      const l = new T.DirectionalLight(color, k);
      l.position.fromArray(a);
      this.scene.add(l);
    }
    this.pivot = new T.Group();
    this.root.add(this.pivot);
    this.indicator = new T.Group();
    this.root.add(this.indicator);
    this.arrow = new T.ArrowHelper(v([1, 0, 0]), v([0, 0, 0]), 1, 0xffffff, 0.25, 0.19);
    this.indicator.add(this.arrow);
    this.arrow.visible = false;
    this.halo = new T.Mesh(
      new T.TorusGeometry(1, 0.027, 8, 50, Math.PI * 0.62),
      new T.MeshBasicMaterial({ color: 0xf7fcff }),
    );
    this.indicator.add(this.halo);
    this.indicator.visible = false;
    this.outline = new T.Mesh(
      new T.BoxGeometry(1, 1, 1),
      new T.MeshBasicMaterial({ color: 0x42cbff, opacity: 0.17, transparent: true, depthWrite: false }),
    );
    this.root.add(this.outline);
    this.outline.visible = false;
    this.observer = new ResizeObserver(() => this.resize());
    bindControls(this.canvas, this);
    this.tick = this.tick.bind(this);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) this.refresh();
    });
    this.reset();
    this.set(SOLVED);
  }
  mount(el, mode, opts) {
    this.observer.disconnect();
    this.mode = mode;
    this.opts = opts;
    this.el = el;
    this.cancel();
    this.guide();
    this.marks = [];
    if (!el) {
      this.canvas.remove();
      return;
    }
    el.replaceChildren(this.canvas);
    this.observer.observe(el);
    this.reset();
    this.resize();
    this.set(this.state);
  }
  resize() {
    if (!this.el) return;
    this.w = this.el.clientWidth;
    this.h = this.el.clientHeight;
    if (!this.w || !this.h) return;
    const max =
      { low: 1, medium: 1.5, high: 2.5 }[this.opts.quality] ||
      ((navigator.hardwareConcurrency || 4) <= 4 ? 1.35 : 2);
    this.dpr = Math.min(devicePixelRatio || 1, max, Math.sqrt(2000000 / (this.w * this.h)));
    if (this.webgl) {
      this.webgl.setPixelRatio(this.dpr);
      this.webgl.setSize(this.w, this.h, false);
    } else {
      this.canvas.width = this.w * this.dpr;
      this.canvas.height = this.h * this.dpr;
    }
    this.camera.aspect = this.w / this.h;
    this.updateCamera();
  }
  reset() {
    this.yaw = 0.674;
    this.pitch = 0.485;
    this.zoomFactor = 1;
    this.lastTouch = performance.now();
    this.updateCamera();
  }
  touch() {
    this.lastTouch = performance.now();
  }
  orbit(dx, dy) {
    this.touch();
    this.yaw -= dx * 0.009;
    this.pitch = clamp(this.pitch + dy * 0.009, -1.555, 1.555);
    this.updateCamera();
  }
  zoom(f) {
    this.zoomFactor = clamp(this.zoomFactor * f, 0.66, 1.65);
    this.updateCamera();
  }
  updateCamera() {
    const a = this.yaw,
      b = this.pitch;
    const span =
      ((this.mode === 'orbit' ? 5.26 : 5.7) * Math.max(1, 1 / this.camera.aspect)) / this.zoomFactor;
    const d = span / 2 / Math.tan((this.camera.fov * Math.PI) / 360);
    this.camera.position
      .set(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b))
      .multiplyScalar(d);
    this.camera.lookAt(0, 0, 0);
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld();
    if (this.guideMove) this.guide(this.guideMove);
    this.refresh();
  }
  pick(x, y) {
    if (this.anim) return;
    const r = this.canvas.getBoundingClientRect();
    this.scene.updateMatrixWorld(true);
    this.ray.setFromCamera(
      { x: ((x - r.left) / r.width) * 2 - 1, y: 1 - ((y - r.top) / r.height) * 2 },
      this.camera,
    );
    const first = this.ray.intersectObjects(this.tiles, false)[0];
    return first?.object.userData.slot;
  }
  project(point) {
    const p = point.clone().project(this.camera);
    return [((p.x + 1) * this.w) / 2, ((1 - p.y) * this.h) / 2, p.z];
  }
  direction(pos, axis) {
    const a = this.project(v(pos)),
      b = this.project(v(pos).add(v(axis)));
    return [b[0] - a[0], b[1] - a[1]];
  }
  set(state, marks = []) {
    this.state = state;
    this.marks = marks;
    for (const { i } of slots) {
      const f = state[i],
        symbol = !!this.opts.symbols,
        key = f + symbol + marks.includes(i);
      if (!this.materials[key]) {
        const mat = finish(f, symbol);
        if (marks.includes(i)) {
          mat.emissive.set(0xff2562);
          mat.emissiveIntensity = 0.84;
        }
        this.materials[key] = mat;
      }
      this.tiles[i].material = this.materials[key];
    }
    this.refresh();
  }
  guide(m) {
    this.guideMove = m;
    this.indicator.visible = this.outline.visible = !!m;
    if (m) {
      const { axis, layer, turns, wide } = describe(m);
      const a = v(axes[axis]),
        sign = Math.sign(turns);
      this.outline.scale.setScalar(3.079);
      this.outline.scale.setComponent(axis, layer === 2 ? 3.08 : wide ? 2.07 : 1.06);
      this.outline.position.copy(a).multiplyScalar(layer === 2 ? 0 : wide ? layer / 2 : layer);
      // The arrow follows a cylindrical arc on the outside of the moving layer.
      const front = this.camera.position.clone();
      front.setComponent(axis, 0);
      if (front.lengthSq() < 0.05) front.copy(v(axes[(axis + 1) % 3]));
      front.normalize();
      const normal = a.clone().multiplyScalar(sign);
      const start = front.applyAxisAngle(normal, -0.73);
      const up = new T.Vector3().crossVectors(normal, start);
      this.indicator.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(start, up, normal));
      this.indicator.position.copy(a).multiplyScalar(layer === 2 ? 0 : layer);
      this.halo.scale.set(2.234, 2.234, 1);
      const ang = Math.PI * 0.62;
      this.arrow.position.set(Math.cos(ang) * 2.234, Math.sin(ang) * 2.234, 0);
      this.arrow.setDirection(v([-Math.sin(ang), Math.cos(ang), 0]));
      this.arrow.setLength(0.255, 0.255, 0.22);
      this.arrow.visible = true;
    }
    this.refresh();
  }
  spin(m, duration) {
    this.cancel();
    this.guide();
    const { axis, turns, contains } = describe(m);
    for (const b of this.blocks.values()) if (contains(b.userData.p)) this.pivot.add(b);
    return new Promise((resolve) => {
      this.anim = {
        axis,
        angle: (turns * Math.PI) / 2,
        start: performance.now(),
        duration: Math.max(1, duration),
        resolve,
      };
      this.refresh();
    });
  }
  cancel() {
    if (!this.anim) return;
    for (const b of [...this.pivot.children]) this.root.add(b);
    this.pivot.rotation.set(0, 0, 0);
    this.anim.resolve();
    this.anim = null;
    this.refresh();
  }
  refresh() {
    this.dirty = true;
    if (!this.raf && this.el && !document.hidden) this.raf = requestAnimationFrame(this.tick);
  }
  tick(time) {
    this.raf = 0;
    if (!this.el || document.hidden || !this.w || !this.h) return;
    const idle = this.mode === 'orbit' && this.opts.motion;
    const dt = clamp(time - (this.lastTime || time), 0, 45);
    this.lastTime = time;
    if (idle && time - this.lastTouch > 2400) {
      this.yaw += dt * 0.000058;
      this.updateCamera();
    }
    if (this.anim) {
      const a = this.anim,
        u = clamp((time - a.start) / a.duration, 0, 1);
      this.pivot.rotation.setFromVector3(
        v(axes[a.axis]).multiplyScalar(a.angle * (u * u * (3 - 2 * u))),
      );
      this.dirty = true;
      if (u === 1) {
        this.cancel();
        return;
      }
    }
    if (this.dirty) {
      this.dirty = false;
      if (this.webgl) this.webgl.render(this.scene, this.camera);
      else this.drawFlat();
    }
    if (!this.raf && (idle || this.anim)) this.raf = requestAnimationFrame(this.tick);
  }
  // Canvas fallback. Project each rounded edge, bevel and guide through the same camera as WebGL.
  drawFlat() {
    const c = this.ctx;
    this.scene.updateMatrixWorld(true);
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    c.clearRect(0, 0, this.w, this.h);
    const polys = [],
      w = Math.min(this.w, this.h) * this.zoomFactor * 0.014;
    const light = v([-0.36, 0.84, 0.47]).normalize();
    this.tiles.forEach((tile, i) => {
      const at = tile.localToWorld(new T.Vector3());
      const n = Z.clone().transformDirection(tile.matrixWorld);
      if (n.dot(this.camera.position.clone().sub(at)) < 0) return;
      const q = (x, y) => this.project(v([x, y, 0]).applyMatrix4(tile.matrixWorld)).slice(0, 2);
      const [x, y, d] = this.project(at);
      const shade = clamp(0.86 + 0.17 * n.dot(light), 0.68, 1.02);
      polys.push({ q, x, y, d, i, shade });
    });
    const rounded = (q, a, r) => {
      c.beginPath();
      c.moveTo(...q(-a + r, -a));
      c.lineTo(...q(a - r, -a));
      c.quadraticCurveTo(...q(a, -a), ...q(a, -a + r));
      c.lineTo(...q(a, a - r));
      c.quadraticCurveTo(...q(a, a), ...q(a - r, a));
      c.lineTo(...q(-a + r, a));
      c.quadraticCurveTo(...q(-a, a), ...q(-a, a - r));
      c.lineTo(...q(-a, -a + r));
      c.quadraticCurveTo(...q(-a, -a), ...q(-a + r, -a));
      c.closePath();
    };
    polys.sort((a, b) => b.d - a.d);
    c.lineJoin = 'round';
    c.lineCap = 'round';
    // Draw joined dark frames first so seams stay closed on distant silhouettes.
    for (const { q } of polys) {
      rounded(q, 0.504, 0.096);
      c.lineWidth = w * 0.63;
      c.strokeStyle = '#070910';
      c.stroke();
      c.fillStyle = '#0c111e';
      c.fill();
    }
    for (const { q, x, y, i, shade } of polys) {
      const color = palette[this.state[i]];
      const frame = c.createLinearGradient(x - w * 5, y - w * 6, x + w * 4, y + w * 5);
      frame.addColorStop(0, '#475068');
      frame.addColorStop(0.19, '#111623');
      frame.addColorStop(0.85, '#090b15');
      frame.addColorStop(1, '#22293a');
      rounded(q, 0.493, 0.1);
      c.fillStyle = frame;
      c.fill();
      c.strokeStyle = '#070910';
      c.lineWidth = w * 0.15;
      c.stroke();
      const fill = c.createLinearGradient(x - w * 4, y - w * 6, x + w * 3, y + w * 7);
      const base = new T.Color(color).multiplyScalar(shade);
      fill.addColorStop(0, base.clone().lerp(new T.Color(0xffffff), 0.105).getStyle());
      fill.addColorStop(0.42, base.getStyle());
      fill.addColorStop(0.93, base.clone().multiplyScalar(0.82).getStyle());
      fill.addColorStop(1, base.clone().multiplyScalar(0.62).getStyle());
      rounded(q, 0.448, 0.108);
      c.fillStyle = fill;
      c.fill();
      const edge = c.createLinearGradient(x, y - w * 5, x, y + w * 5);
      edge.addColorStop(0, '#ffffff9c');
      edge.addColorStop(0.35, '#ffffff12');
      edge.addColorStop(0.85, '#05072222');
      edge.addColorStop(1, '#0000005e');
      c.lineWidth = w * 0.28;
      c.strokeStyle = edge;
      c.stroke();
      if (this.marks.includes(i) || (this.guideMove && describe(this.guideMove).contains(slots[i].p))) {
        c.lineWidth = w * 0.44;
        c.strokeStyle = this.marks.includes(i) ? '#ff338f' : '#7beaff';
        c.stroke();
      }
      if (this.opts.symbols) {
        c.fillStyle = 'BR.'.includes(this.state[i]) ? 'white' : '#09172c';
        c.font = 'bold ' + w * 4 + 'px sans-serif';
        c.textAlign = 'center';
        c.fillText(symbols[this.state[i]], x, y + w);
      }
    }
    if (this.guideMove) {
      const arc = Array.from({ length: 33 }, (_, j) => {
        const t = (j * Math.PI * 0.62) / 32;
        return this.project(
          this.indicator.localToWorld(v([Math.cos(t) * 2.234, Math.sin(t) * 2.234, 0])),
        );
      });
      const [x, y] = arc.at(-1),
        [px, py] = arc.at(-4),
        a = Math.atan2(y - py, x - px);
      for (const [width, stroke] of [
        [1.34, '#071938d4'],
        [0.75, '#ffffff'],
      ]) {
        c.strokeStyle = stroke;
        c.lineWidth = width * w;
        c.beginPath();
        arc.forEach(([u, b]) => c.lineTo(u, b));
        c.stroke();
        c.beginPath();
        for (const angle of [a - 0.62, a + 0.62]) {
          c.moveTo(x, y);
          c.lineTo(x - w * 2.32 * Math.cos(angle), y - w * 2.32 * Math.sin(angle));
        }
        c.stroke();
      }
    }
  }
  dispose() {
    this.cancel();
    this.observer.disconnect();
    cancelAnimationFrame(this.raf);
    this.scene.traverse((b) => {
      b.geometry?.dispose();
      b.material?.dispose();
    });
    for (const m of Object.values(this.materials)) {
      m.map?.dispose();
      m.dispose();
    }
    this.webgl?.dispose();
  }
}
