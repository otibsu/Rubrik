# Hasil pengujian RubikPro 3D 1.1.0

Pemeriksaan dilakukan pada 13 Desember 2026. Bagian di bawah mencatat pemeriksaan versi 1.1.0. Hasil untuk versi sebelumnya tetap tersedia di akhir.

## Pemeriksaan otomatis versi 1.1.0

| Pengujian | Hasil |
| --- | --- |
| `tests/friendly.mjs` | 18 variasi petunjuk arah, 16 urutan latihan dengan dua putaran 90° pada langkah 180°, 50 acakan untuk input per sisi, dan pemeriksaan preferensi lama lulus. Pemilihan dan pembatalan suara diuji dengan objek tiruan. |
| `tests/solver.mjs 125` | 125 dari 125 kondisi acak valid selesai. Pemeriksaan 1.500 putaran, pembatalan, pengulangan dan penolakan 10 input tidak valid lulus. |
| `tests/features.mjs` | Target 16 pelajaran, editor, warna HSV sintetis, timer, statistik, penyimpanan, gestur sintetis, antrean, geometri Three.js dan respons penolakan kamera lulus. |
| `tests/offline.mjs` | Model cache offline mencakup 54 aset dan halaman awal di subfolder. |

## Penggunaan interaktif versi 1.1.0

- Membuka beranda tema terang dan gelap. Memeriksa tampilan desktop dan pratinjau berukuran 320×568, 360×760, 390×844 dan 844×390. Setelah koreksi tampilan sempit, lebar isi halaman belajar, permainan dan editor sama dengan lebar yang tersedia di bingkai 320 piksel.
- Memilih arah yang salah, mencoba lagi, menyelesaikan bab, mencoba contoh di tengah latihan, kembali ke langkah sebelumnya, dan melanjutkan dari beranda. Dua gerakan F berturut-turut di bab 4 menghasilkan satu langkah F2 yang sah.
- Mengacak, meminta petunjuk, mencoba satu gerakan, membuka panduan, mencoba maju dan mundur, serta menjalankan pemutaran otomatis. Solusi editor yang diperiksa mencapai 100% dalam 18 langkah.
- Menghapus satu warna, menerima pemberitahuan kotak kosong, beralih ke sisi lain, kembali ke sisi yang belum lengkap, mengurungkan perubahan dan mengganti cara pengisian ke jaring 2D dan Rubik 3D.
- Memeriksa pemberitahuan pembaruan dan progres setelah muat ulang. Pada satu pemeriksaan perlu memuat ulang halaman setelah memilih Perbarui.

## Batas pengujian versi 1.1.0

Ukuran HP menggunakan bingkai peramban desktop. Pengujian langsung bersama anak, kamera fisik, sentuhan pada Android dan iOS, kualitas narasi asli, performa WebGL pada GPU ponsel, pemasangan PWA di gawai dan penggunaan dengan jaringan diputus secara fisik belum dilakukan. Pengujian tidak mencakup semua kombinasi tombol.

---

# Hasil pengujian RubikPro 3D 1.0.0

Tanggal pemeriksaan 13 Desember 2026 WIB. Pengujian logika menggunakan Node.js 24.24.0. Pemeriksaan antarmuka menggunakan Chromium dan server statis lokal.

## Hasil otomatis

| Pemeriksaan | Hasil |
| --- | --- |
| Empat putaran 90°, invers, dan dua putaran 180° untuk 18 notasi dasar dan lanjutan | Lulus |
| 1.500 gerakan campuran dibandingkan langkah demi langkah dengan Cube.js | Lulus |
| Undo seluruh rangkaian, redo, invers, dan pemotongan cabang redo | Lulus |
| 10 contoh input rusak, warna tidak lengkap, putaran keping tidak mungkin, paritas dan pusat | Ditolak |
| Kociemba dua fase, masukan hanya 54 bidang, tanpa riwayat | 125 dari 125 selesai |
| Pengacakan kondisi penuh, verifikasi urutan dari posisi selesai | Lulus |
| Jaring 2D yang diisi ulang dan dibandingkan untuk 80 acakan | Lulus |
| Posisi dan orientasi 26 bagian dan 54 stiker dalam adegan Three.js | Lulus untuk 13 gerakan, termasuk rotasi dan wide move |
| Deteksi raycasting pada pusat tiga sisi terlihat | Lulus |
| Persyaratan dan target akhir seluruh 16 bab | Lulus |
| Urutan animasi, pembatalan tugas lama dan gestur satu/dua jari | Lulus dengan simulasi peristiwa input |
| HSV, 24 kombinasi warna sintetis dan kalibrasi | Lulus |
| Penolakan izin kamera dan pilihan Isi manual | Lulus dengan respons NotAllowedError yang disimulasikan |
| PB, Ao5, Ao12, DNF, penalti +2 dan pembuatan grafik | Lulus |
| Simpan, baca ulang dan tolak cadangan rusak | Lulus |
| Model service worker tanpa jaringan di subfolder | 43 sumber daya dan alamat awal ditemukan dalam cache |

Uji solver memakai skrip worker asli dalam konteks JavaScript terisolasi dengan pengganti `importScripts` dan `postMessage`. Kondisi acak dibuat oleh Cube.js. Sejumlah kondisi juga diberi rotasi atau gerak irisan sebelum normalisasi. Solusi diputar ulang di mesin koordinat terpisah. Pada satu eksekusi 125 kondisi, panjang rata-ratanya 21,568 gerakan dengan maksimum 22. Angka ini khusus sampel tersebut. Pengujian menggunakan sampel acak baru setiap dijalankan.

## Pemeriksaan di peramban

- Memeriksa beranda gelap dan terang, simulator, editor, latihan, tantangan, timer, statistik, dan pengaturan.
- Menggeser stiker, menguji undo/redo, mengacak, meminta solusi dan memutar otomatis hingga 100%. Menguji maju dan mundur satu langkah serta jeda.
- Memasukkan contoh, mengubah bidang pada kubus 3D, melihat jumlah putih menjadi 10, memastikan validasi menolak, mengurungkan perubahan, dan menjalankan solver.
- Membuka panel kamera dan beralih ke input manual tanpa mengaktifkan kamera fisik.
- Menyelesaikan bab pertama dan melihat XP masuk ke statistik. Menjalankan timer fisik dengan spasi dan memeriksa riwayat.
- Menyelesaikan acakan timer virtual 19 gerakan dengan memasukkan putaran invers melalui kontrol layar. Waktu berhenti otomatis dan masuk ke riwayat virtual.
- Memuat salinan dari subfolder bertingkat dan menjalankan Web Worker solver di sana. Memeriksa status cache lokal, notifikasi pembaruan, aktivasi, muat ulang, serta keberadaan catatan waktu dan progres.
- Memeriksa bingkai potret 320×650, 390×844 dan 480×800, serta lanskap 568×320 dan 800×390. Memperbaiki lebar panggung dan tata letak panel. Tampilan desktop juga diperiksa.
- Tidak terlihat galat JavaScript aplikasi di log pada alur yang diperiksa. Pengujian ini tidak mencakup semua kombinasi tombol.

## Batas verifikasi

Peramban uji menggunakan jalur Canvas 2D. Geometri dan raycasting Three.js diuji secara numerik tanpa GPU. Hasil WebGL 2, kelancaran 60 FPS, gestur multitouch fisik, getaran, dan suara pada gawai target belum diukur. Kamera nyata termasuk USB, pengaruh cahaya dan pantulan, instalasi dari layar utama Android/iOS, serta pengoperasian setelah perangkat benar-benar terputus dari internet belum diuji. Pemeriksaan jalur GitHub Pages dilakukan di subfolder server lokal. Belum ada publikasi ke repositori GitHub pengguna.

## Pemeriksaan lanjutan pada perangkat

1. Buka situs melalui HTTPS, periksa putaran pada ponsel dan ubah orientasinya. Coba cubit dengan dua jari dan pastikan lapisan tetap pada posisi awal.
2. Pindai Rubik yang sudah tersusun. Tiap warna harus berjumlah sembilan dan aplikasi harus menyatakan keenam sisi selesai. Lanjutkan dengan Rubik yang sudah diacak.
3. Tolak izin kamera sekali, gunakan input manual, lalu aktifkan izin kembali di peramban. Coba kalibrasi dalam pencahayaan berbeda.
4. Pasang aplikasi. Setelah cache siap, tutup aplikasi, aktifkan mode pesawat, lalu buka kembali dan selesaikan contoh.
5. Ekspor cadangan, buka pada perangkat lain, dan periksa jumlah bab, waktu, dan riwayat setelah impor.
