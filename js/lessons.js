// Huruf pada setup dan alg selalu merujuk ke posisi, bukan warna.
// Setiap setup dimulai dari putih di atas, hijau di depan, merah di kanan.
// Bab 4–10 saling menyambung. Sebelum bab 6 seluruh kubus diputar z2.
// Bab 13–16 membentuk rangkaian lain untuk latihan CFOP.
const edgeLast = "z2 R2 U R U R' U' R' U' R' U R'";
const cornerLast = edgeLast + " R2 B2 R F R' B2 R F' R";
const orientLast = cornerLast + " R U2 R' U' R U' R'";
const crossLast = orientLast + " F U R U' R' F'";
const middle = crossLast + " F' U' F U R U R' U'";
const first = middle + " z2 R' D R";

const pll = "z2 F R U' R' U R U R2 F' R U R U' R'";
const oll = pll + " F U R U' R' U R U' R' F'";
const pair = oll + " R U R' U'";

export const lessons = [
  {
    title: 'Mengenal bagian Rubik',
    intro:
      'Bagian tengah punya satu warna, rusuk dua warna, dan sudut tiga warna. Setiap keping bergerak bersama semua warnanya.',
    task: 'Putar sisi kanan satu kali. Ikuti rusuk putih-merah dari depan ke atas.',
    notes: [
      'Cari kotak putih di tengah kolom kanan sisi depan. Merah ada di sebelahnya, pada keping yang sama.',
      'Lihat sisi kanan secara langsung. Gerakan R berarti putaran 90° searah jarum jam dari arah itu.',
      'Sesudah R, rusuk tadi menyambungkan pusat putih dan merah.',
    ],
    setup: "R'",
    alg: 'R',
    goal: 'sequence',
  },
  {
    title: 'Pusat dan warna sisi',
    intro:
      'Warna pusat menentukan warna akhir sebuah sisi. Satu sisi bisa tampak rapi walau baris di sebelahnya masih salah.',
    task: 'Putar sisi atas berlawanan arah jarum jam hingga baris hijau berada di atas pusat hijau.',
    notes: [
      'Pertahankan putih di atas dan hijau di depan. Awalnya baris teratas di depan berwarna merah.',
      "Bayangkan melihat kubus dari atas untuk menentukan arah U'.",
      'Periksa keempat sisi samping. Baris atas tiap sisi harus cocok dengan pusatnya.',
    ],
    setup: 'U',
    alg: "U'",
    goal: 'sequence',
  },
  {
    title: 'Membaca notasi',
    intro:
      'U dan D berarti atas dan bawah. R dan L berarti kanan dan kiri. F dan B berarti depan dan belakang.',
    task: 'Ikuti empat gerakan secara berurutan. Mulai dari sisi kanan, lalu sisi atas.',
    notes: [
      'Baca notasi dari kiri ke kanan dengan posisi kubus tetap.',
      'Huruf tunggal berarti 90° searah jarum jam saat menatap sisi tersebut. Tanda petik membalik arahnya. Angka 2 berarti 180°.',
      "R U R' U' tidak langsung membatalkan diri. Urutan gerakan menentukan hasilnya.",
    ],
    setup: "U R U' R'",
    alg: "R U R' U'",
    goal: 'sequence',
  },
  {
    title: 'Salib putih',
    intro:
      'Empat rusuk putih membentuk salib. Warna kedua tiap rusuk juga harus cocok dengan pusat di sisi sampingnya.',
    task: 'Bawa rusuk putih-hijau dari bawah ke atas dengan setengah putaran depan.',
    notes: [
      'Pegang putih di atas dan hijau di depan. Tiga rusuk putih sudah benar.',
      'Kotak hijau pada rusuk sasaran sudah sejajar dengan pusat hijau. Putar F2 untuk mengangkatnya.',
      'Cek keempat sambungan warna samping. Sudut putih boleh belum rapi.',
    ],
    setup: first + ' F2',
    alg: 'F2',
    goal: 'cross',
  },
  {
    title: 'Sudut putih',
    intro: 'Sebuah sudut masuk di antara tiga pusat yang warnanya sama dengan ketiga warna keping itu.',
    task: 'Masukkan sudut putih-hijau-merah ke kanan atas depan tanpa merusak salib.',
    notes: [
      'Sudut sasaran berada di kanan bawah depan. Bagian putihnya menghadap kanan.',
      "Buka ruang dengan R', geser bagian bawah dengan D', lalu kembalikan sisi kanan dengan R.",
      'Periksa bahwa seluruh sisi putih dan baris teratas keempat sisi samping sudah rapi.',
    ],
    setup: first,
    alg: "R' D' R",
    goal: 'first',
  },
  {
    title: 'Lapisan kedua',
    intro:
      'Kubus kini dibalik dengan putih di bawah, kuning di atas, hijau di depan, dan oranye di kanan. Cari rusuk atas tanpa warna kuning.',
    task: 'Pindahkan rusuk hijau-oranye dari atas depan ke celah depan kanan.',
    notes: [
      'Bagian hijau rusuk sasaran menghadap depan. Oranye menghadap atas dan cocok dengan pusat kanan.',
      "Untuk memasukkan ke kanan, geser rusuk menjauh dengan U. Lanjutkan R U' R'.",
      "Sambung dengan U' F' U F. Periksa dua baris bawah pada keempat sisi samping.",
    ],
    setup: middle,
    alg: "U R U' R' U' F' U F",
    goal: 'second',
  },
  {
    title: 'Salib kuning',
    intro:
      'Fokus pada empat rusuk atas. Untuk tahap ini, warna samping rusuk dan arah sudut boleh belum cocok.',
    task: 'Ubah garis kuning mendatar menjadi salib dengan enam gerakan.',
    notes: [
      'Lihat dari atas. Garis kuning melewati pusat dari kiri ke kanan, dengan hijau tetap di depan.',
      "Buka sisi depan dengan F, lakukan R U R' U', lalu tutup dengan F'.",
      'Perhatikan dua rusuk yang kini menghadap atas. Dua lapisan bawah tetap utuh.',
    ],
    setup: crossLast,
    alg: "F R U R' U' F'",
    goal: 'yellowCross',
  },
  {
    title: 'Sisi kuning',
    intro: 'Salib selesai. Sekarang arahkan keempat sudut kuning ke atas. Contoh ini memakai pola Sune.',
    task: 'Pertahankan satu sudut kuning yang menghadap atas di kiri depan saat mulai.',
    notes: [
      'Pastikan kuning di atas dan hijau di depan. Sudut kanan depan memperlihatkan kuning pada sisi depan.',
      "Pisahkan urutan menjadi R U R' U lalu R U2 R'. Perhatikan setengah putaran U2.",
      'Setelah langkah terakhir, sembilan kotak atas berwarna kuning. Letak keping samping masih akan diperbaiki.',
    ],
    setup: orientLast,
    alg: "R U R' U R U2 R'",
    goal: 'yellow',
  },
  {
    title: 'Posisi sudut terakhir',
    intro:
      'Kuning sudah penuh. Sekarang cocokkan dua warna samping setiap sudut atas dengan kedua pusat di bawahnya.',
    task: 'Pertahankan sudut kiri depan yang sudah tepat dan pindahkan tiga sudut lainnya.',
    notes: [
      'Sudut kiri depan memuat kuning, hijau, dan merah. Gunakan posisi ini sebagai patokan awal.',
      "Kelompokkan gerakan menjadi R' F R' B2 lalu R F' R' B2 R2. B2 memutar sisi belakang setengah putaran.",
      'Di tiap sisi samping, periksa kotak kiri dan kanan baris atas. Kotak di antara keduanya boleh belum cocok.',
    ],
    setup: cornerLast,
    alg: "R' F R' B2 R F' R' B2 R2",
    goal: 'corners',
  },
  {
    title: 'Rusuk terakhir',
    intro:
      'Tiga rusuk atas masih perlu berpindah. Sisi belakang yang sudah biru penuh adalah patokan untuk contoh ini.',
    task: 'Tukar posisi tiga rusuk secara siklik hingga keenam sisi rapi.',
    notes: [
      'Biarkan biru di belakang, hijau di depan, dan kuning di atas. Di depan terlihat oranye di antara dua kotak hijau.',
      "Latih bagian pertama R U' R U R U R, lalu bagian kedua U' R' U' R2.",
      'Cek keenam sisi. Masing-masing harus berisi sembilan kotak sewarna.',
    ],
    setup: edgeLast,
    alg: "R U' R U R U R U' R' U' R2",
    goal: 'solved',
  },
  {
    title: 'Menyelesaikan sendiri',
    intro:
      'Coba selesaikan acakan pendek ini tanpa melihat contoh terlebih dahulu. Ada beberapa cara yang sah.',
    task: 'Selesaikan keenam sisi. Periksa salib putih, dua lapisan bawah, lalu sisi atas.',
    notes: [
      'Kuning ada di atas. Cari putih pada rusuk atas depan dan perhatikan pusat hijau di bawahnya.',
      "Jika buntu, coba F2 lalu U R U' R' untuk merapikan dua lapisan bawah.",
      'Kenali garis mendatar di atas. Gunakan pola salib kuning dari bab sebelumnya untuk menuntaskan kasus ini.',
    ],
    setup: "z2 F U R U' R' F' R U R' U' F2",
    alg: "F2 U R U' R' F R U R' U' F'",
    goal: 'solved',
  },
  {
    title: 'CFOP dalam satu latihan',
    intro:
      'CFOP membagi penyelesaian menjadi salib, pasangan dua lapisan awal, orientasi lapisan akhir, lalu penempatan keping terakhir.',
    task: 'Selesaikan contoh empat tahap ini. Berhenti sejenak di tiap titik pemeriksaan.',
    notes: [
      'Cross selesai setelah F2. Periksa keempat rusuk putih di bawah.',
      "Untuk F2L, pasangkan sudut dan rusuk terakhir dengan U R U' R'. Dua lapisan bawah kini lengkap.",
      "Untuk OLL, lakukan F R U R' U' F'. Seluruh kuning menghadap atas pada kasus ini.",
      'Untuk PLL, selesaikan tiga rusuk terakhir seperti pada latihan pemula. Biru tetap di belakang.',
    ],
    setup: edgeLast + " F U R U' R' F' R U R' U' F2",
    alg: "F2 U R U' R' F R U R' U' F' R U' R U R U R U' R' U' R2",
    goal: 'solved',
  },
  {
    title: 'Cross • Rencana empat gerakan',
    intro:
      'Susun salib putih langsung di bawah. Rencanakan urutan sebelum mulai agar pandangan tetap tertuju pada keping berikutnya.',
    task: 'Bangun salib di bawah, lalu sejajarkan seluruh rusuk samping dengan satu putaran D.',
    notes: [
      'Kuning di atas dan hijau di depan. Amati dua rusuk putih yang tampak di sisi atas.',
      "Sesudah R' F2 L, keempat rusuk putih menghadap bawah. Warna sampingnya masih bergeser.",
      'Putar D dari sudut pandang bawah. Cek bahwa rusuk bawah depan sesuai dengan pusat hijau.',
    ],
    setup: pair + " D' L' F2 R",
    alg: "R' F2 L D",
    goal: 'cross',
  },
  {
    title: 'F2L • Pasangan kanan',
    intro:
      'F2L menyatukan sudut lapisan putih dengan rusuk lapisan tengah, lalu memasukkan keduanya sekaligus.',
    task: 'Pasangkan sudut putih-hijau-oranye dengan rusuk hijau-oranye. Isi celah depan kanan.',
    notes: [
      'Sudut sasaran berada di kanan atas depan. Kotak putihnya menghadap depan. Rusuk pasangannya ada di kanan atas, dengan hijau menghadap atas.',
      "Mulai dengan U. Buka celah memakai R dan geser pasangan dengan U'.",
      "Tutup dengan R'. Pastikan salib putih dan tiga pasangan yang lain kembali utuh.",
    ],
    setup: pair,
    alg: "U R U' R'",
    goal: 'second',
  },
  {
    title: 'OLL • Pola siku',
    intro:
      'OLL mengarahkan semua warna lapisan terakhir ke atas. Urutan ini menangani satu pola rusuk dan sudut sekaligus.',
    task: 'Temukan siku kuning di kiri dan belakang pusat atas. Arahkan semua kuning ke atas.',
    notes: [
      'Pada posisi awal, dua rusuk kuning menghadap atas dan belum ada sudut kuning yang menghadap atas.',
      "Mulai dengan F. Ulangi empat gerakan R U R' U' sebanyak dua kali, kemudian tutup dengan F'.",
      'Cek dua lapisan bawah dan sembilan kotak kuning. Tahap PLL akan merapikan warna samping.',
    ],
    setup: oll,
    alg: "F R U R' U' R U R' U' F'",
    goal: 'yellow',
  },
  {
    title: 'PLL • Permutasi T',
    intro:
      'PLL memindahkan keping atas ke tempat akhirnya. Pada pola T, dua sudut bertetangga dan dua rusuk berseberangan harus bertukar.',
    task: 'Tukar kedua sudut di kanan serta rusuk kiri dan kanan lapisan atas.',
    notes: [
      'Pegang hijau di depan. Dua sudut kiri sudah cocok dengan pusat merah. Rusuk depan dan belakang juga sudah tepat.',
      "Latih tiga bagian berurutan. Mulai R U R' U', lanjut R' F R2 U' R', lalu U' R U R' F'.",
      'Periksa keempat baris samping. Pada contoh ini kubus selesai tanpa tambahan putaran U.',
    ],
    setup: pll,
    alg: "R U R' U' R' F R2 U' R' U' R U R' F'",
    goal: 'solved',
  },
];
