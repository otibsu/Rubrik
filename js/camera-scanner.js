import { FACES, names, labels } from './cube-engine.js';
import { data, save } from './storage.js';
import { $, btn, opt, faceGrid, feedback } from './ui.js';
export function hsv(rgb) {
  const [r, g, b] = rgb.map((x) => x / 255);
  const v = Math.max(r, g, b),
    d = v - Math.min(r, g, b);
  const h = !d ? 0 : v === r ? ((g - b) / d + 6) % 6 : v === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [60 * h, v ? d / v : 0, v];
}
const defaults = {
  U: [0, 0.03, 0.95],
  R: [355, 0.86, 0.85],
  F: [141, 0.85, 0.66],
  D: [53, 0.91, 0.95],
  L: [25, 0.89, 1],
  B: [218, 0.89, 0.8],
};
export function classify(rgb, calibration = {}) {
  const [h, s, v] = hsv(rgb);
  const dist = (f) => {
    const [a, b, c] = calibration[f] || defaults[f];
    const delta = Math.min(Math.abs(h - a), 360 - Math.abs(h - a));
    return (
      (f === 'U' ? 0 : (delta / 43) ** 2 * Math.max(0.2, s)) + (s - b) ** 2 * 2.65 + (v - c) ** 2 * 0.34
    );
  };
  return [...FACES].sort((x, y) => dist(x) - dist(y))[0];
}
// Sample patches, not single pixels, and take channel medians to suppress specular highlights.
export function readPatches(video) {
  const c = document.createElement('canvas'),
    ctx = c.getContext('2d', { willReadFrequently: true });
  const w = video.videoWidth,
    h = video.videoHeight,
    side = Math.min(w, h) * 0.8;
  if (!side) throw Error('Tunggu hingga gambar terlihat, lalu coba lagi.');
  c.width = c.height = 300;
  ctx.drawImage(video, (w - side) / 2, (h - side) / 2, side, side, 0, 0, 300, 300);
  return Array.from({ length: 9 }, (_, i) => {
    const pixels = ctx.getImageData((i % 3) * 100 + 30, Math.floor(i / 3) * 100 + 30, 40, 40).data;
    return [0, 1, 2].map(
      (j) => Array.from({ length: 1600 }, (_, k) => pixels[k * 4 + j]).sort((a, b) => a - b)[800],
    );
  });
}
const order = 'FRBLUD';
const up = { F: 'U', R: 'U', B: 'U', L: 'U', U: 'B', D: 'F' };
const hint = [
  'Hadapkan hijau ke kamera, putih di atas.',
  'Putar seluruh kubus ke kiri hingga merah menghadap kamera.',
  'Putar lagi ke kiri hingga biru menghadap kamera.',
  'Putar lagi ke kiri hingga oranye menghadap kamera.',
  'Kembalikan hijau ke depan. Miringkan bagian atas ke kamera.',
  'Kembalikan hijau ke depan. Angkat bagian bawah ke kamera.',
];
export function scanner(app, { commit, manual, paletteHTML, getColor, setColor }) {
  let stream,
    session = 0,
    k = 0,
    review = null,
    raw = null,
    devices = [],
    id = '';
  function stop() {
    session++;
    stream?.getTracks().forEach((t) => t.stop());
    stream = null;
  }
  function render() {
    const face = order[k];
    $('#scanner').innerHTML = `<div class="col">
      <div class="between"><b>Sisi ${k + 1}/6 · ${names[face]}</b><select id="side" aria-label="Pilih sisi">${opt(
        [...order].map((f, i) => [i, labels[f] + ' (' + f + ')']),
        k,
      )}</select></div>
      <p class="small">${hint[k]} Tepi atas gambar harus berbatasan dengan pusat ${names[up[face]]}.</p>
      ${
        !review
          ? `<div class="scan" ${stream ? '' : 'hidden'}><video id="camera" muted autoplay playsinline></video><div class="gridmask">${'<i></i>'.repeat(9)}</div></div>
        ${
          devices.length > 1
            ? `<select aria-label="Sumber kamera" id="camDevice">${opt(
                devices.map((d, i) => [d.deviceId, d.label || 'Kamera ' + (i + 1)]),
                id,
              )}</select>`
            : ''
        }
        ${stream ? `<div class="grid2 tight">${btn('snap', 'Ambil warna', 'Camera', 'primary')}${btn('calibrate', 'Kalibrasi pusat', 'Focus')}</div>${btn('stopCamera', 'Matikan kamera', 'Square')}` : btn('enable', 'Aktifkan kamera', 'Camera', 'primary')}
        <small>Posisikan satu sisi di dalam kotak. Saat warna meleset, kalibrasi menggunakan kotak pusat sisi ini. Foto diproses di perangkatmu.</small>`
          : `<div class="focusface" style="width:190px;margin:auto">${faceGrid(review.join('') + 'U'.repeat(45), 'U', [], 'reviewPaint').replace('>U</button>', '>' + face + '</button>')}</div>
         <small>Periksa hasil. Pilih warna lalu ketuk kotak untuk mengoreksi. Pusat mengikuti urutan pemindaian.</small>
         <div id="scanPalette">${paletteHTML(false)}</div>
         <div class="grid2 tight">${btn('retake', 'Ambil ulang', 'RotateCcw')}${btn('confirmScan', 'Simpan sisi', 'Check', 'primary')}</div>`
      }
      <div class="grid2 tight">${btn('clearCal', 'Atur ulang kalibrasi', 'RefreshCw')}${btn('manual', 'Isi manual', 'Grid3X3')}</div>
      </div>`;
    if (stream && !review) {
      const video = $('#camera');
      video.srcObject = stream;
      video.play().catch(() => {
        if (video.isConnected)
          feedback('Pratinjau belum aktif. Izinkan kamera lalu coba lagi.', 'error');
      });
    }
  }
  async function enable() {
    stop();
    const n = session;
    feedback('Meminta akses kamera…');
    if (!navigator.mediaDevices?.getUserMedia) {
      feedback(
        'Kamera memerlukan HTTPS atau localhost. Pilih Isi manual jika kamera tidak tersedia.',
        'error',
      );
      return;
    }
    try {
      const st = await navigator.mediaDevices.getUserMedia({
        video: {
          ...(id ? { deviceId: { exact: id } } : { facingMode: { ideal: 'environment' } }),
          width: { ideal: 1280 },
        },
        audio: false,
      });
      if (n !== session || !app.live()) {
        st.getTracks().forEach((t) => t.stop());
        return;
      }
      stream = st;
      id = st.getVideoTracks()[0].getSettings().deviceId || '';
      devices = (await navigator.mediaDevices.enumerateDevices().catch(() => [])).filter(
        (d) => d.kind === 'videoinput',
      );
      if (n !== session || !app.live()) return;
      render();
      feedback('');
    } catch (e) {
      if (n !== session || !app.live()) return;
      stop();
      id = '';
      render();
      feedback(
        e.name === 'NotAllowedError'
          ? 'Izin kamera ditolak. Izinkan di pengaturan browser atau pilih Isi manual.'
          : 'Kamera tidak dapat diakses. Periksa perangkat atau pilih Isi manual.',
        'error',
      );
    }
  }
  function action(a, b) {
    const f = order[k];
    if (a === 'manual') return manual();
    if (a === 'enable') return enable();
    if (a === 'stopCamera') {
      stop();
      render();
      feedback('Kamera dimatikan.');
    }
    if (a === 'snap' || a === 'calibrate') {
      try {
        raw = readPatches($('#camera'));
      } catch (e) {
        feedback(e.message, 'error');
        return;
      }
      if (a === 'calibrate') {
        data.calibration[f] = hsv(raw[4]);
        save();
        feedback('Kalibrasi ' + names[f] + ' tersimpan.', 'success');
        return;
      }
      review = raw.map((p) => classify(p, data.calibration));
      const ok = review[4] === f;
      review[4] = f;
      render();
      feedback(
        ok
          ? 'Periksa kesembilan bidang sebelum menyimpan.'
          : 'Warna pusat tampak berbeda. Periksa arah atau lakukan kalibrasi.',
        ok ? '' : 'error',
      );
    }
    if (a === 'color' && review) {
      setColor(b.dataset.color);
      $('#scanPalette').innerHTML = paletteHTML(false);
    }
    if (a === 'reviewPaint' && review) {
      review[Number(b.dataset.idx)] = getColor();
      render();
    }
    if (a === 'retake') {
      review = null;
      render();
      feedback('');
    }
    if (a === 'confirmScan' && review) {
      commit(f, review.join(''));
      review = null;
      if (k === 5) {
        manual();
        feedback('Sisi bawah tersimpan. Periksa seluruh sisi, lalu cari solusi.');
        return;
      }
      k++;
      render();
      feedback('Warna ' + names[f] + ' tersimpan. Lanjut ke sisi berikutnya.', 'success');
    }
    if (a === 'clearCal') {
      data.calibration = {};
      save();
      feedback('Kalibrasi kembali ke nilai awal.');
    }
  }
  render();
  return {
    action,
    change(el) {
      if (el.id === 'side') {
        k = Number(el.value);
        review = null;
        render();
        feedback('');
      }
      if (el.id === 'camDevice') {
        id = el.value;
        enable();
      }
    },
    destroy: stop,
    hide() {
      stop();
      if ($('#scanner')) render();
    },
  };
}
