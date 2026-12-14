import { prefs, data, restore, validateBackup, day } from './storage.js';
import { main, head, opt, btn, link, toggle, feedback, modal, close, speed, $ } from './ui.js';
import { unlock, sound } from './audio.js';
export function page(app) {
  let backup;
  function render() {
    main(
      head('Pengaturan') +
        `<div class="grid2"><div class="col">
      <section class="panel col"><h2>Tampilan dan animasi</h2>
        <label class="switchrow">Tema <select data-pref="theme">${opt(
          [
            ['dark', 'Gelap'],
            ['light', 'Terang'],
          ],
          prefs.theme,
        )}</select></label>
        <label class="switchrow">Kualitas grafis <select data-pref="quality">${opt(
          [
            ['auto', 'Otomatis'],
            ['low', 'Rendah'],
            ['medium', 'Sedang'],
            ['high', 'Tinggi'],
          ],
          prefs.quality,
        )}</select></label>
        <label class="switchrow">Kecepatan animasi ${speed()}</label>
        ${toggle('motion', 'Animasi tambahan', prefs.motion)}${toggle('symbols', 'Huruf pada warna Rubik', prefs.symbols)}
        <small>P putih, M merah, H hijau, K kuning, O oranye, B biru. Pusat pada jaring 2D menampilkan notasi posisi.</small>
      </section>
      <section class="panel col"><h2>Suara dan sentuhan</h2>${toggle('sound', 'Efek suara', prefs.sound)}
        <label class="switchrow">Volume <input data-pref="volume" type="range" min="0" max="100" value="${prefs.volume}"></label>
        ${navigator.vibrate ? toggle('vibrate', 'Getaran ringan', prefs.vibrate) : '<small>Getaran tidak didukung peramban ini.</small>'}
        ${toggle('inspection', 'Inspeksi timer 15 detik', prefs.inspection)}
      </section></div>
      <div class="col"><section class="panel col"><h2>Data dan progres</h2>
        <p>Progres disimpan di peramban ini. Ekspor cadangan sebelum mengganti perangkat atau berpindah alamat situs.</p>
        ${btn('export', 'Ekspor data JSON', 'Download', 'primary')}${btn('import', 'Impor cadangan', 'Upload')}
        <input type="file" accept=".json,application/json" id="upload" hidden><div id="feedback" role="status"></div>
        ${link('statistik', 'Lihat statistik', 'ChartColumn', 'ghost')}
      </section>
      <section class="panel col"><h2>Pasang RubikPro 3D</h2>
        <p id="offline">Memeriksa kesiapan offline…</p>
        ${btn('install', 'Pasang aplikasi', 'Smartphone')}
        <small>Di iPhone atau iPad, gunakan menu Bagikan di Safari lalu Tambahkan ke Layar Utama. Di Android dan komputer, gunakan menu pemasangan peramban.</small>
        <small>RubikPro 3D 1.1.0 · Three.js r170 · Cube.js 1.3.2</small>
      </section></div></div>`,
    );
    if (navigator.serviceWorker?.controller && 'caches' in window) {
      caches
        .match(new URL('./index.html', document.baseURI))
        .then((hit) => {
          if (app.live())
            $('#offline').textContent = hit
              ? 'Aset utama tersimpan. Siap digunakan offline.'
              : 'Cache belum siap. Muat ulang saat terhubung ke internet.';
        })
        .catch(() => {
          if (app.live())
            $('#offline').textContent = 'Status penyimpanan offline belum dapat diperiksa.';
        });
    } else
      $('#offline').textContent =
        'Buka melalui HTTPS atau localhost. Tunggu pemasangan selesai lalu muat ulang untuk memeriksa mode offline.';
    $('#upload').onchange = async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      try {
        if (f.size > 12000000) throw Error();
        backup = validateBackup(JSON.parse(await f.text()));
        if (!app.live()) return;
        modal(
          'Pulihkan cadangan?',
          `<div class="col"><p>Cadangan memuat ${backup.runs.length} catatan dan ${backup.lessons.length} bab selesai. Mengimpor akan mengganti data perangkat ini.</p>${btn('confirm', 'Ganti dengan cadangan', 'Upload', 'primary')}${btn('close', 'Batal')}</div>`,
        );
      } catch {
        if (app.live())
          feedback('File bukan cadangan RubikPro 3D yang valid atau melebihi 12 MB.', 'error');
      }
      e.target.value = '';
    };
  }
  render();
  return {
    action: async (a) => {
      if (a === 'export') {
        const url = URL.createObjectURL(
            new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
          ),
          el = document.createElement('a');
        el.href = url;
        el.download = 'RubikPro-' + day() + '.json';
        el.click();
        setTimeout(() => URL.revokeObjectURL(url), 1200);
      }
      if (a === 'import') $('#upload').click();
      if (a === 'confirm' && backup) {
        restore(backup);
        close();
        location.reload();
      }
      if (a === 'install') {
        const p = app.install();
        if (p) {
          try {
            await p.prompt();
            return;
          } catch {}
        }
        modal(
          'Pasang aplikasi',
          '<p>Buka alamat situs di peramban utama. Pilih Pasang aplikasi atau Tambahkan ke Layar Utama. Jika menu tidak tersedia, periksa dukungan PWA peramban dan koneksi HTTPS.</p>',
        );
      }
    },
    theme: render,
    change(el) {
      if (['sound', 'volume'].includes(el.dataset.pref)) {
        unlock();
        sound('turn');
      }
    },
  };
}
