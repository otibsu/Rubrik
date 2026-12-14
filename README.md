# RubikPro 3D

Aplikasi statis berbahasa Indonesia untuk menyelesaikan Rubik 3×3, melatih gerakan, dan mencatat waktu. Semua modul, font, ikon, dan pustaka untuk menjalankan aplikasi sudah ada di dalam paket. Tidak ada proses build, akun aplikasi, kunci API, atau basis data server.

## Mulai bermain di versi 1.1.0

- **Belajar** membuka bab pertama yang belum selesai. Ikuti satu petunjuk, lalu pilih arah atau geser kotak pada Rubik. Gunakan **Lihat contoh** lalu **Coba sendiri** untuk melanjutkan posisi latihan sebelum menonton. Buka **Semua bab** untuk memilih materi.
- **Main Bebas** membuka posisi terakhir. Tekan **Acak Rubik** lalu susun warnanya. Setelah diacak, pilih **Petunjuk** untuk melihat satu gerakan atau **Tunjukkan solusi** untuk panduan lengkap. Atur kesulitan lewat **Pilihan bermain**.
- **Bantu Susun** memandu pengisian Rubik fisik per sisi. Untuk mencoba tanpa Rubik fisik, buka **Pilihan lain → Coba contoh → Cari solusi**. Hadapkan pusat hijau ke depan dan putih ke atas saat memulai solusi. Pilih **Langkah berikutnya** atau **Otomatis**.
- **Menu** membuka daftar lengkap kegiatan termasuk tantangan, timer, statistik, dan pengaturan.

Pada perangkat dengan suara bahasa Indonesia lokal yang didukung peramban, nyalakan suara dan atur volume di atas nol. Ketuk ikon pengeras suara di samping petunjuk untuk mendengar instruksi. Suara narasi memakai Web Speech API. Pengguna baru mendapat tema terang dan tingkat Pemula. Preferensi yang sudah tersimpan tetap digunakan.

## Memasang patch dari versi 1.0.0

1. Simpan salinan berkas lama. Untuk cadangan progres, pilih **Menu → Pengaturan → Ekspor data JSON**.
2. Ekstrak arsip patch lalu salin isinya ke folder situs lama yang memuat `index.html`. Gabungkan isi folder dan timpa berkas bernama sama. Pertahankan berkas lama lainnya, termasuk `vendor/` dan `manifest.json`.
3. Untuk GitHub Pages, unggah berkas yang berubah beserta subfoldernya ke jalur semula dalam satu commit. Unggah isi patch, bukan berkas ZIP. Tidak ada perubahan backend.
4. Buka alamat situs yang sama. Pilih **Perbarui** jika diminta. Bila tampilan lama masih terlihat, tutup tab lain dari situs tersebut dan muat ulang. Biarkan data situs tetap tersimpan agar progres terbaca. Periksa nomor versi 1.1.0 di Pengaturan.

## Jalankan secara lokal

Ekstrak ZIP. Buka terminal di folder yang memuat `index.html` dan jalankan salah satu perintah berikut jika Python 3 sudah terpasang.

**Windows**

```powershell
py -m http.server 8000 --bind 127.0.0.1
```

**macOS atau Linux**

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Buka [http://localhost:8000/](http://localhost:8000/) di peramban pada komputer tersebut. Hentikan server dengan Ctrl+C. Alternatifnya, gunakan Live Server di VS Code. Membuka HTML langsung dengan skema `file://` dapat membuat modul, kamera, atau worker gagal dimuat.

## Terbitkan di GitHub Pages

1. Buat repositori baru, misalnya `rubikpro`. Untuk GitHub Free, pilih repositori publik. Jangan masukkan cadangan JSON pribadi ke repositori.
2. Pilih **Add file → Upload files**. Unggah **isi folder hasil ekstrak**. Pastikan `index.html`, `manifest.json`, `sw.js`, `css/`, `js/`, `assets/`, dan `vendor/` berada di tingkat teratas. Sertakan `.nojekyll` agar GitHub menyajikan berkas statis secara langsung. Jika file tersembunyi terlewat, buat dengan **Add file → Create new file** dan isi satu baris kosong.
3. Simpan perubahan ke cabang `main`. Di **Settings → Pages → Build and deployment**, pilih **Deploy from a branch**.
4. Pilih cabang `main` dan folder `/(root)`, lalu tekan **Save**. Tunggu proses publikasi berhasil. Buka alamat yang ditampilkan di Pages, biasanya `https://NAMA-PENGGUNA.github.io/rubikpro/`.
5. Coba alur **Bantu Susun → Pilihan lain → Coba contoh → Cari solusi** dan **Main Bebas → Acak Rubik**. Jalur aset bersifat relatif dan navigasi memakai hash, sehingga tidak perlu mengatur ulang URL saat nama repositori berubah.

Panduan resmi [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Kontrol dan notasi

| Aksi | Cara |
| --- | --- |
| Memutar lapisan | Geser pada bidang warna saat bermain. Pada mode editor, ketuk untuk mewarnai. |
| Memutar kamera | Geser latar kosong atau gunakan dua jari. Pada beranda, geser bagian mana pun di area kubus. |
| Zoom | Gunakan roda tetikus di ruang latihan atau cubit dengan dua jari. |
| Putaran | R kanan, L kiri, U atas, D bawah, F depan, B belakang. Tahan Shift untuk membalik arah dari keyboard. |
| Variasi | Tanda petik berarti berlawanan arah jarum jam. Angka 2 berarti 180°. Selalu lihat langsung dari sisi yang disebut. |
| Lanjutan | M, E, S memutar lapisan tengah. x, y, z memutar seluruh kubus. Rw atau r memutar dua lapisan kanan. |
| Rangkaian | Masukkan `R U R' U'` pada **Main Bebas → Tombol notasi dan algoritma**, lalu tekan Enter atau tombol putar. Batas 300 gerakan per rangkaian. |
| Panduan | Gunakan tombol maju, mundur, ulangi, kembali ke awal, atau spasi untuk menjeda dan melanjutkan. |
| Simpan | Simulasi disimpan setelah gerakan selesai. Gunakan satu tab aktif untuk menghindari perubahan bersamaan. |

Tombol ulang acakan memulai ulang kondisi yang sama. Mode Ahli mengambil kondisi acak valid dan menghitung urutan pengacaknya. Panjang acakan tidak menyatakan jumlah minimum gerakan solusi.

## Memasukkan Rubik fisik

Skema pusat bawaan adalah putih di atas, hijau di depan, merah di kanan, kuning di bawah, oranye di kiri dan biru di belakang. Posisi pusat dikunci. Gunakan Rubik dengan skema warna tersebut.

- **Per sisi** menampilkan sembilan kotak. Pilih warna lalu ketuk setiap kotak sesuai Rubik asli. Pusat dikunci. Pilih **Sisi berikutnya** jika semua kotak sudah diisi. Gunakan daftar sisi untuk mengoreksi sisi tertentu. Tekan **Cari solusi** setelah semua sisi lengkap.
- **Jaring 2D** memberi tampilan enam sisi. Pada layar sempit pilih satu sisi di jaring, lalu ketuk kotak besar di bawahnya. Pada desktop kotak di jaring dapat diwarnai langsung.
- **Rubik 3D** memakai data yang sama. Pilih warna dan ketuk bidang. Geser kubus untuk membalik sudut pandang. Perubahan sudut kamera tidak mengubah posisi logis U dan F.
- **Kamera** meminta izin saat tombol aktivasi ditekan. Isi satu sisi penuh di dalam kisi. Hindari pantulan lampu dan bayangan. Kalibrasikan warna dengan pusat di kotak tengah. Ambil warna, periksa sembilan kotak, lalu koreksi dan simpan sisi. Ulangi untuk keenam sisi. Pilih kamera eksternal di daftar jika tersedia. Jika akses ditolak, pilih **Isi manual**.

| Sisi yang menghadap kamera | Pusat | Tepi atas gambar berbatasan dengan |
| --- | --- | --- |
| F | Hijau | Putih |
| R | Merah | Putih |
| B | Biru | Putih |
| L | Oranye | Putih |
| U | Putih | Biru |
| D | Kuning | Hijau |

Pemindai menggunakan median RGB dan jarak HSV pada sembilan petak. Gambar tetap di perangkat. Nilai kalibrasi dan warna pilihan dapat tersimpan secara lokal. Gunakan situs HTTPS atau localhost yang dibuka langsung di peramban. Izin pada aplikasi peramban tertanam bisa terbatas. Lihat [dokumentasi akses kamera](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia).

**Cek warna** memeriksa kelengkapan, jumlah warna, pusat, jenis dan keunikan keping, orientasi dan paritas. Untuk kesalahan paritas, tanda menunjukkan bagian yang perlu ditinjau. Sistem tidak dapat memastikan bidang mana yang salah saat beberapa koreksi mungkin valid.

Solver hanya menerima susunan bidang. Pencarian dua arah menangani solusi pendek hingga empat putaran. Cube.js menjalankan Kociemba dua fase di Web Worker untuk kasus lain. Solusi diperiksa kembali menggunakan mesin gerak terpisah. Metode ini tidak menjamin solusi terpendek. Persiapan tabel pertama dapat memerlukan beberapa detik di ponsel.

## Belajar, tantangan, dan waktu

- Sebelas bab dasar dan lima pelajaran lanjutan menyediakan kondisi contoh, panduan gerakan dan pemeriksaan hasil. Bagian CFOP berisi latihan kasus terpilih. Latihan pertama mengikuti urutan, sedangkan latihan lapisan memeriksa hasil posisi kubus.
- Tujuh misi mencakup acakan harian, tanpa bantuan, salib putih, satu lapisan, batas waktu, batas gerakan, dan ingatan algoritma. Misi harian menggunakan tanggal perangkat. XP diberikan sekali untuk setiap pelajaran baru serta sekali per jenis misi per hari.
- Di **Timer → Fisik**, acak sesuai notasi, lalu ketuk angka atau tekan spasi untuk memulai dan menghentikan waktu. Catatan fisik berdasarkan input pengguna. **Virtual** mulai pada putaran pertama dan berhenti setelah animasi penyelesaian terakhir.
- Jika inspeksi aktif, ketukan pertama memulai hitung mundur. Di atas 15 detik berlaku +2 dan di atas 17 detik menjadi DNF. Penalti dapat dikoreksi di riwayat ketika ada waktu penyelesaian.
- Rekor dan Ao5/Ao12 terpisah per mode timer. Rata-rata membuang satu hasil tertinggi dan satu terendah. Dua DNF membuat rata-rata DNF. Dashboard menggabungkan hasil mandiri dan memisahkan jumlah penyelesaian dibantu.
- Untuk mencatat simulasi mandiri, gunakan **Acak Rubik**. Menggunakan undo, redo, petunjuk, algoritma otomatis, atau panduan akan menandai percobaan sebagai dibantu. Memutar kubus selesai dengan tangan untuk bereksperimen juga masuk kategori dibantu. Penghitung waktu simulasi berbeda dari timer yang dipakai untuk mengejar rekor.

## Progres, pemasangan dan pembaruan

Data disimpan dengan kunci `rubikpro-v1` di localStorage per alamat asal dan profil peramban. Profil penyamaran, pembersihan data situs, perangkat berbeda atau alamat host baru dapat menghilangkan akses ke progres lama. Gunakan **Pengaturan → Ekspor data JSON** sebelum pindah alamat. Impor memeriksa struktur data dan meminta persetujuan sebelum mengganti data saat ini. Data tidak disinkronkan antargawai.

Buka situs sekali secara daring, biarkan semua aset selesai dimuat, dan periksa status di **Pengaturan**. Gunakan **Pasang aplikasi** jika ditawarkan. Di iPhone atau iPad, gunakan Safari, lalu Bagikan dan Tambahkan ke Layar Utama. Dukungan pemasangan dan penyimpanan offline mengikuti kebijakan peramban. Untuk memeriksa cache, muat ulang, putuskan koneksi, lalu buka kembali alamat yang sama.

Saat memperbarui berkas program, sesuaikan daftar `files` dan ubah akhiran revisi `name` di `sw.js`. Publikasikan semua perubahan dalam satu commit. Cache versi baru dipasang sebelum yang lama dihapus. Pengguna dapat menunda aktivasi. Selesaikan timer atau panduan aktif sebelum menekan **Perbarui**. Jangan menghapus kunci localStorage saat mengganti versi.

## Struktur program dan dependensi

| Lokasi | Tanggung jawab |
| --- | --- |
| `index.html`, `css/` | Tampilan, tema, area aman, tata letak responsif |
| `js/simple.js`, `voice.js`, `face-steps.js` | Petunjuk arah, pembacaan suara lokal dan urutan pengisian warna |
| `js/main.js`, `home.js`, `ui.js` | Navigasi, menu, kontrol, rute dan pemuatan modul sesuai kebutuhan |
| `js/cube-engine.js`, `cube-validator.js`, `scramble.js` | Koordinat bilangan bulat, 54 bidang, validasi dan pengacakan |
| `js/cube-renderer.js`, `cube-controls.js`, `cube-animation.js` | Three.js, raycasting, gestur, antrean dan proyeksi Canvas 2D |
| `js/cube-solver.js`, `solver-worker.js`, `guide.js` | Pemecahan posisi, verifikasi dan pemutaran solusi |
| `js/color-editor.js`, `camera-scanner.js` | Input 2D, 3D, kalibrasi, dan kamera |
| `js/play.js`, `lessons.js`, `learning.js`, `challenge.js` | Simulator, isi materi, penilaian dan misi |
| `js/timer.js`, `statistics.js`, `records.js` | Waktu, penalti, grafik dan rekor |
| `js/audio.js`, `storage.js`, `settings.js` | Efek bunyi Web Audio, penyimpanan dan preferensi |
| `manifest.json`, `sw.js`, `assets/` | PWA, cache, font, ikon dan layar awal |
| `vendor/` | Salinan dependensi lokal dan lisensinya |
| `tests/` | Pengujian otomatis tanpa pemasangan npm |
| `PENGUJIAN.md` | Hasil dan batas verifikasi |

Three.js 0.170.0 dan RoundedBoxGeometry r170 berlisensi MIT. Jalur impor geometri disesuaikan agar lokal. Cube.js 1.3.2 berlisensi MIT. Ikon antarmuka memakai sebagian Lucide 1.8.0. Font Plus Jakarta Sans variabel Latin berasal dari Fontsource 5.2.6. Salinan lisensi terdapat di `vendor/` dan `assets/fonts/OFL.txt`. Nunito variabel Latin memakai @fontsource-variable/nunito 5.2.6 dengan lisensi di `assets/fonts/NUNITO.txt`. Ikon beranda dibuat khusus untuk aplikasi ini.

## Menjalankan pengujian

Gunakan Node.js 22.7 atau lebih baru dari folder `index.html`. Tidak perlu menginstal paket tambahan.

```bash
node tests/solver.mjs 125
node tests/features.mjs
node tests/friendly.mjs
node tests/offline.mjs
```

Lihat `PENGUJIAN.md` untuk membedakan pengujian otomatis, pemeriksaan interaktif, dan pengujian yang masih memerlukan perangkat fisik.
