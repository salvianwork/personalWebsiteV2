// Skenario adalah rancangan ilustratif, bukan proyek pelanggan.
// `kolom` menggambar diagram dari kiri ke kanan. Tiap kotak berisi satu atau dua
// baris teks, paling panjang 12 karakter per baris agar muat di ponsel.

export type Kotak = {
  teks: string[];
  jenis: 'masuk' | 'data' | 'proses' | 'orang' | 'laporan';
  arti: string;
  inti?: boolean;
};
export type Skenario = {
  slug: string;
  tombol: string;
  judul: string;
  kutipan: string;
  situasi: string;
  lapis: string[]; // nama tiap kolom diagram
  kolom: Kotak[][];
  alur: string;
  tanya: { q: string; alasan: string }[];
  keputusan: { pilihan: string; untung: string; risiko: string }[];
  poc: string[];
  ukuran: { nama: string; arti: string }[];
};

export const skenario: Skenario[] = [
  {
    slug: 'prospek-tercecer',
    tombol: 'Prospek tercecer',
    judul: 'Merapikan prospek sebelum menambah target penjualan',
    kutipan: 'Prospek banyak, tetapi yang ditelepon hanya sebagian.',
    situasi:
      'Permintaan pertama biasanya “kami butuh lebih banyak prospek”. Padahal prospek yang ada sering tersimpan di lembar kerja berbeda, dihubungi dua orang sekaligus, atau dibiarkan sampai dingin.',
    lapis: ['Sumber', 'Penyatuan', 'Pengolahan', 'Hasil'],
    kolom: [
      [{ teks: ['Situs web'], jenis: 'masuk',
          arti: 'Formulir di situs mengirim prospek langsung, jadi tidak ada lagi salin tempel dari email.' }, { teks: ['Pameran'], jenis: 'masuk',
          arti: 'Kartu nama dari pameran dipindai hari itu juga, sebelum orangnya lupa pernah bertemu.' }, { teks: ['Rujukan'], jenis: 'orang',
          arti: 'Rujukan sering paling hangat. Sumbernya dicatat supaya perujuknya bisa diberi kabar.' }],
      [{ teks: ['Satu data', 'prospek'], jenis: 'data', inti: true,
          arti: 'Ini jantungnya. Data ganda digabung, sehingga satu orang tidak ditelepon dua kali.' }],
      [{ teks: ['Skor', 'prioritas'], jenis: 'proses',
          arti: 'Skor membantu memilih siapa yang dihubungi pagi ini, bukan siapa yang paling atas di daftar.' }, { teks: ['Pembagian', 'otomatis'], jenis: 'proses',
          arti: 'Setiap prospek langsung punya pemilik. Tidak ada lagi “saya kira kamu yang pegang”.' }],
      [{ teks: ['Laporan', 'pipeline'], jenis: 'laporan',
          arti: 'Tim dan pimpinan membaca angka yang sama, jadi rapat bisa membahas keputusan.' }],
    ],
    alur: 'Prospek dari semua sumber masuk ke satu data CRM dan yang ganda digabung. Skor membantu menentukan siapa dihubungi lebih dulu, pembagian otomatis memastikan setiap prospek punya pemilik, dan pimpinan membaca laporan pipeline yang sama dengan tim.',
    tanya: [
      { q: 'Kapan sebuah prospek dianggap layak?', alasan: 'Tanpa definisi bersama, skor dan laporan akan terus diperdebatkan.' },
      { q: 'Siapa yang memiliki prospek saat ini?', alasan: 'Aturan wilayah atau produk menentukan cara pembagian otomatis.' },
      { q: 'Data apa yang benar-benar diisi tim sales?', alasan: 'Kolom wajib yang terlalu banyak membuat orang kembali ke lembar kerja.' },
    ],
    keputusan: [
      { pilihan: 'Aturan sederhana', untung: 'Cepat dipasang dan mudah dijelaskan', risiko: 'Kurang peka saat pola pasar berubah' },
      { pilihan: 'Skor prediktif', untung: 'Belajar dari riwayat penjualan', risiko: 'Butuh data historis yang cukup dan bersih' },
      { pilihan: 'Pembagian manual', untung: 'Manajer memegang kendali penuh', risiko: 'Prospek menunggu saat manajer sibuk' },
    ],
    poc: [
      'Satu tim sales dan dua sumber prospek yang paling ramai.',
      'Data lama dibersihkan dulu, lalu disalin ke lingkungan uji.',
      'Batas lulus disepakati bersama pelanggan sebelum uji coba dimulai.',
    ],
    ukuran: [
      { nama: 'Waktu respons', arti: 'Lama dari prospek masuk sampai pertama kali dihubungi' },
      { nama: 'Prospek tanpa pemilik', arti: 'Jumlah prospek yang belum ditugaskan ke siapa pun' },
      { nama: 'Konversi', arti: 'Persentase prospek layak yang menjadi peluang penjualan' },
    ],
  },
  {
    slug: 'kanal-terpisah',
    tombol: 'Kanal terpisah',
    judul: 'Menyatukan telepon, WhatsApp, dan email dalam satu layar',
    kutipan: 'Pelanggan harus mengulang cerita setiap pindah kanal.',
    situasi:
      'Tiap kanal sering dibeli di waktu berbeda dan dikelola tim berbeda. Pelanggan yang sudah menulis di WhatsApp tetap ditanya dari awal saat menelepon, dan pimpinan tidak punya satu angka yang bisa dipercaya.',
    lapis: ['Kanal', 'Penyatuan', 'Penanganan', 'Pencatatan'],
    kolom: [
      [{ teks: ['Telepon'], jenis: 'masuk',
          arti: 'Tetap penting untuk urusan mendesak. Riwayatnya sekarang ikut tersimpan.' }, { teks: ['WhatsApp'], jenis: 'masuk',
          arti: 'Biasanya paling ramai. Pesan masuk ke tim, bukan ke ponsel pribadi seseorang.' }, { teks: ['Email'], jenis: 'masuk',
          arti: 'Cocok untuk lampiran dan urusan resmi. Tidak perlu lagi kotak masuk bersama.' }],
      [{ teks: ['Satu antrean', 'semua kanal'], jenis: 'proses', inti: true,
          arti: 'Semua kanal memakai aturan prioritas yang sama, jadi yang mendesak tidak kalah cepat.' }],
      [{ teks: ['Layar', 'agen'], jenis: 'orang',
          arti: 'Riwayat lintas kanal ada di satu layar. Pelanggan tidak perlu mengulang cerita.' }],
      [{ teks: ['Data', 'CRM'], jenis: 'data',
          arti: 'Percakapan tercatat kembali di sini, supaya tim berikutnya punya konteks.' }],
    ],
    alur: 'Semua kanal masuk ke satu antrean dengan aturan prioritas yang sama. Agen membuka satu layar berisi riwayat lintas kanal, dan setiap percakapan tercatat kembali ke CRM.',
    tanya: [
      { q: 'Sistem mana yang menyimpan data pelanggan paling benar?', alasan: 'Jawabannya menentukan arah integrasi dan siapa yang membersihkan data ganda.' },
      { q: 'Apakah agen menangani lebih dari satu kanal?', alasan: 'Bila ya, beban percakapan serentak harus diatur sejak awal.' },
      { q: 'Berapa lama percakapan wajib disimpan?', alasan: 'Kebijakan data memengaruhi lokasi penyimpanan, biaya, dan hak akses.' },
    ],
    keputusan: [
      { pilihan: 'Ganti semua sekaligus', untung: 'Satu platform dan satu kontrak', risiko: 'Gangguan operasional bila migrasi meleset' },
      { pilihan: 'Pindah per kanal', untung: 'Risiko kecil dan tim sempat belajar', risiko: 'Dua sistem berjalan bersamaan sementara waktu' },
      { pilihan: 'Hanya integrasi', untung: 'Investasi lama tetap terpakai', risiko: 'Pelaporan tetap bergantung pada tiap sistem' },
    ],
    poc: [
      'WhatsApp dan telepon lebih dulu, dengan sekelompok kecil agen.',
      'Riwayat pelanggan muncul di layar agen dari data uji yang disamarkan.',
      'Tim TI pelanggan ikut memeriksa hak akses dan pencatatan aktivitas.',
    ],
    ukuran: [
      { nama: 'Pertanyaan berulang', arti: 'Seberapa sering pelanggan diminta mengulang informasi' },
      { nama: 'Lama penanganan', arti: 'Waktu dari kontak pertama sampai masalah selesai' },
      { nama: 'Kelengkapan data', arti: 'Persentase percakapan yang tercatat di CRM' },
    ],
  },
  {
    slug: 'pertanyaan-berulang',
    tombol: 'Pertanyaan berulang',
    judul: 'Memakai agen AI untuk pertanyaan rutin, dengan jalur ke manusia',
    kutipan: 'Tim kami menjawab pertanyaan yang sama sepanjang hari.',
    situasi:
      'Agen AI menarik saat demo, tetapi gagal bila sumber jawabannya usang atau pelanggan terjebak tanpa jalan ke manusia. Rancangan yang baik dimulai dari batasnya: apa yang boleh dijawab, dan kapan harus berhenti.',
    lapis: ['Masuk', 'Keputusan', 'Rujukan', 'Pengawasan'],
    kolom: [
      [{ teks: ['Pertanyaan', 'pelanggan'], jenis: 'masuk',
          arti: 'Mulai dari tiga topik yang paling sering muncul, bukan dari semua topik.' }],
      [{ teks: ['Agen AI'], jenis: 'proses', inti: true,
          arti: 'Menjawab hanya dari sumber yang disetujui, dan tahu kapan harus berhenti.' }],
      [{ teks: ['Basis', 'pengetahuan'], jenis: 'data',
          arti: 'Mutu jawaban bergantung pada halaman ini, jadi harus ada pemiliknya.' }, { teks: ['Sistem', 'pesanan'], jenis: 'data',
          arti: 'Dipakai untuk memeriksa status pesanan yang sebenarnya, bukan menebak.' }, { teks: ['Agen', 'manusia'], jenis: 'orang',
          arti: 'Jalan keluar yang selalu tersedia, lengkap dengan ringkasan percakapan.' }],
      [{ teks: ['Tinjauan', 'kualitas'], jenis: 'laporan',
          arti: 'Contoh percakapan dibaca rutin. Kesalahan di sini jadi bahan perbaikan.' }],
    ],
    alur: 'Agen AI menjawab dari basis pengetahuan yang disetujui dan memeriksa status lewat sistem pesanan. Bila ragu atau diminta, percakapan pindah ke manusia beserta ringkasannya. Contoh percakapan ditinjau rutin.',
    tanya: [
      { q: 'Siapa yang memperbarui sumber jawaban?', alasan: 'Tanpa pemilik yang jelas, jawaban AI akan ikut usang.' },
      { q: 'Topik apa yang tidak boleh dijawab mesin?', alasan: 'Keluhan berat, sengketa, dan data sensitif perlu aturan khusus.' },
      { q: 'Apa akibatnya bila jawaban salah?', alasan: 'Risiko menentukan seberapa ketat persetujuan dan pengawasannya.' },
    ],
    keputusan: [
      { pilihan: 'Membantu agen dulu', untung: 'Manusia tetap memeriksa setiap jawaban', risiko: 'Penghematan waktu datang lebih lambat' },
      { pilihan: 'Langsung ke pelanggan', untung: 'Layanan tersedia sepanjang waktu', risiko: 'Kesalahan langsung terlihat pelanggan' },
      { pilihan: 'Hanya topik terpilih', untung: 'Mutu lebih mudah dijaga', risiko: 'Cakupan awal terbatas' },
    ],
    poc: [
      'Tiga topik rutin dengan sumber jawaban yang sudah diperiksa.',
      'Diuji dengan pertanyaan asli yang disamarkan, termasuk yang sengaja menjebak.',
      'Pindah ke manusia harus berhasil di setiap percakapan uji.',
    ],
    ukuran: [
      { nama: 'Selesai tanpa agen', arti: 'Dihitung hanya bila pelanggan tidak kembali dengan masalah sama' },
      { nama: 'Ketepatan jawaban', arti: 'Dinilai manusia dari sampel percakapan' },
      { nama: 'Kepuasan pelanggan', arti: 'Dibandingkan antara jalur AI dan jalur manusia' },
    ],
  },
];
