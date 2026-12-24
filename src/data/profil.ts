// Semua data pribadi ada di file ini. Repo ini publik: tulis hanya yang boleh dibaca siapa saja.
//
// Nama dan LinkedIn dibaca dari file .env (tidak ikut ter-commit) sampai pemiliknya
// setuju menampilkannya: PUBLIC_NAMA dan PUBLIC_LINKEDIN.
//
// Ubah `contoh` menjadi false setelah satu bagian berisi data asli.
// Setelah semuanya asli, ubah `draf` menjadi false: penanda draf hilang dan
// mesin pencari boleh mengindeks situs. Build akan gagal bila masih ada contoh.

export const draf = true;

export const profil = {
  nama: import.meta.env.PUBLIC_NAMA ?? 'Nama lengkap',
  peran: 'Solution Engineer',
  judul: 'Dari masalah bisnis ke rancangan yang bisa dibuktikan.',
  intro:
    'Saya bekerja di sisi presales: menggali kebutuhan pelanggan, merancang solusinya, lalu membuktikannya lewat demo.',
};

// Kosongkan ('') yang tidak ingin ditampilkan.
export const kontak = {
  email: '',
  linkedin: import.meta.env.PUBLIC_LINKEDIN ?? '',
  cv: '',
};

export const keahlian = {
  contoh: true,
  kelompok: [
    { nama: 'Menggali kebutuhan', isi: ['Wawancara discovery', 'Pemetaan proses', 'Analisis RFP dan tender'] },
    { nama: 'Merancang solusi', isi: ['Arsitektur Salesforce', 'Integrasi CRM dan API', 'Estimasi ruang lingkup'] },
    { nama: 'Membuktikan nilai', isi: ['Demo sesuai skenario', 'Proof of concept', 'Perhitungan ROI'] },
    { nama: 'Menyampaikan', isi: ['Proposal teknis', 'Presentasi untuk direksi', 'Serah terima ke tim delivery'] },
  ],
};

// Jabatan dan nama sertifikasi berasal dari judul profil LinkedIn. Sisanya belum diketahui.
export const pengalaman = {
  contoh: true,
  daftar: [
    { jabatan: 'Solution Engineer', tempat: 'Perusahaan dan periode menyusul', isi: 'Jenis pelanggan, solusi yang ditangani, dan satu hasil yang bisa dibuktikan akan ditulis di sini.' },
    { jabatan: 'Pengalaman sebelumnya', tempat: 'Menyusul', isi: 'Tanggung jawab yang paling relevan dengan presales akan ditulis di sini.' },
  ],
  sertifikasi: ['Certified Salesforce Administrator'],
};

if (!draf && (keahlian.contoh || pengalaman.contoh)) {
  throw new Error('src/data/profil.ts: masih ada bagian contoh, jadi `draf` belum boleh false.');
}
