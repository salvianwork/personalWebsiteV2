// Untaian garis tipis. Tiap <canvas data-untai="..."> menggambar satu bentuk:
//   alir        pita yang berputar pelan mengikuti kursor dan guliran (pembuka)
//   arsitektur  garis yang melewati simpul diagram
//   tahap       pita yang menyempit di tiap [data-titik]
//   temu        garis dari tepi kanan yang bertemu di tombol kontak
// Gambar hanya diperbarui selama ada gerakan, jadi tidak membebani perangkat saat diam.

const N = 80; // titik per garis
const PI = Math.PI;
const SEMPIT = 700; // sama dengan batas di global.css

const jepit = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const halus = (v: number) => { const x = jepit(v); return x * x * (3 - 2 * x); };
const campur = (a: number, b: number, t: number) => a + (b - a) * t;

type Ukuran = { w: number; h: number; kotak: DOMRect };
type Garis = (j: number, t: number) => [number, number]; // j: -1..1, t: 0..1

class Untai {
  c: CanvasRenderingContext2D;
  bentuk: string;
  wadah: HTMLElement;
  jumlah = innerWidth <= SEMPIT ? 22 : 34;
  titik = new Float32Array(this.jumlah * N * 2);
  asal: Float32Array | null = null; // bentuk sebelumnya, saat berganti rancangan
  sorot = new Float32Array(this.jumlah).fill(1);
  fase = 0;
  mulai = 0;
  jalan = false;
  dekat = false;
  kursor = { x: 0, y: 0, kuat: 0, tuju: 0 };

  constructor(public el: HTMLCanvasElement, public diam: boolean) {
    this.c = el.getContext('2d')!;
    this.bentuk = el.dataset.untai!;
    this.wadah = el.parentElement!;
  }

  warna() {
    const s = getComputedStyle(this.el);
    return ['--garis-a', '--garis-b', '--garis-c'].map((n) => s.getPropertyValue(n).trim());
  }

  garis({ w, h, kotak }: Ukuran): Garis {
    const sempit = innerWidth <= SEMPIT;
    const letak = (e: Element) => {
      const r = e.getBoundingClientRect();
      return { x: r.left - kotak.left + r.width / 2, y: r.top - kotak.top + r.height / 2, kanan: r.right - kotak.left };
    };
    if (this.bentuk === 'arsitektur') {
      const kolom: { x: number; y: number }[][] = [];
      for (const s of this.wadah.querySelectorAll<HTMLElement>('.simpul')) (kolom[Number(s.dataset.k)] ??= []).push(letak(s));
      const ruas = kolom.length - 1;
      return (j, t) => {
        const k = Math.min(ruas - 1, Math.floor(t * ruas)), u = t * ruas - k;
        const lewat = (isi: { x: number; y: number }[]) => {
          const p = ((j + 1) / 2) * isi.length * 0.9999, n = Math.floor(p);
          return { ...isi[n], geser: (p - n - 0.5) * (sempit ? 34 : 52) };
        };
        const a = lewat(kolom[k]), b = lewat(kolom[k + 1]), s = halus((u - 0.12) / 0.76), g = campur(a.geser, b.geser, s);
        return sempit ? [campur(a.x, b.x, s) + g, campur(a.y, b.y, u)] : [campur(a.x, b.x, u), campur(a.y, b.y, s) + g];
      };
    }
    if (this.bentuk === 'tahap') {
      const titik = [...document.querySelectorAll('[data-titik]')].map(letak);
      const arah = sempit ? 'y' : 'x', panjang = sempit ? h : w, lebar = sempit ? w * 0.42 : h * 0.4;
      const simpul = titik.map((p) => p[arah]);
      const jarak = simpul[1] - simpul[0];
      const sumbu = sempit ? titik[0].x : titik[0].y;
      return (j, t) => {
        const p = t * panjang * 1.03;
        const i = (p - simpul[0]) / jarak;
        // Di luar titik terakhir pita terus mekar sampai tepi layar.
        const kini = simpul.findLastIndex((s) => s <= p);
        const u = kini < 0 ? i : kini >= simpul.length - 1 ? kini + (p - simpul[kini]) / jarak : kini + (p - simpul[kini]) / (simpul[kini + 1] - simpul[kini]);
        const y = sumbu + j * lebar * Math.sin(PI * u) * (0.85 + 0.15 * Math.cos(this.fase + j * 2));
        return sempit ? [y, p] : [p, y];
      };
    }
    if (this.bentuk === 'temu') {
      const r = letak(document.querySelector('.kontak .tombol') ?? document.querySelector('.kontak .aksi p')!);
      if (!sempit) return (j, t) => {
        const buka = halus((t - 0.08) / 0.92);
        const putar = Math.cos(PI * 1.1 * t + this.fase + 0.5);
        return [campur(r.kanan, w * 1.02, t), r.y + buka * (-h * 0.16 + j * h * 0.5 * putar) + Math.sin(t * PI) * h * 0.08];
      };
    }
    // alir: pita yang berputar sepanjang lintasan
    const bertumpuk = innerWidth <= 960; // pita berada di bawah teks
    return (j, t) => {
      const tengah = bertumpuk ? h * (0.72 - 0.42 * halus(t)) : h * (0.93 - 0.55 * halus((t - 0.3) / 0.7));
      const lebar = bertumpuk ? h * campur(0.2, 0.42, t) : h * campur(0.05, 0.4, halus((t - 0.24) / 0.66));
      const putar = PI * 1.75 * t + this.fase + 0.55;
      return [
        w * campur(-0.04, 1.04, t) + Math.sin(putar) * j * w * 0.045,
        tengah + Math.cos(putar + j * 0.35) * j * lebar + Math.sin(t * PI * 2) * h * 0.05,
      ];
    };
  }

  bangun = () => {
    if (this.jalan || !this.dekat || !this.el.offsetWidth) return;
    this.jalan = true;
    requestAnimationFrame(this.bingkai);
  };

  bingkai = (waktu: number) => {
    this.jalan = false;
    const w = this.el.offsetWidth, h = this.el.offsetHeight;
    if (!w || !h) return;
    if (!this.mulai) this.mulai = waktu;
    const d = Math.min(devicePixelRatio || 1, 2);
    if (this.el.width !== Math.round(w * d) || this.el.height !== Math.round(h * d)) {
      this.el.width = Math.round(w * d);
      this.el.height = Math.round(h * d);
    }
    const kotak = this.el.getBoundingClientRect();
    const umur = this.diam ? 9 : (waktu - this.mulai) / 1000;
    const k = this.kursor;
    k.kuat += (k.tuju - k.kuat) * 0.09;

    const tujuFase = this.diam ? 0 : (innerHeight * 0.3 - (kotak.top + scrollY > innerHeight ? kotak.top : -scrollY)) * 0.0011
      + k.kuat * (k.x / w - 0.5) * 0.7;
    this.fase += (tujuFase - this.fase) * (this.diam ? 1 : 0.07);

    const rumus = this.garis({ w, h, kotak });
    const pindah = this.asal ? halus(umur / 0.8) : 1;
    const tumbuh = this.asal ? 1 : umur / 1.5;
    const [wa, wb, wc] = this.warna();
    const c = this.c;
    c.setTransform(d, 0, 0, d, 0, 0);
    c.clearRect(0, 0, w, h);
    c.lineWidth = 1.35;
    c.lineCap = 'round';

    const aktif = this.wadah.querySelector<HTMLElement>('.simpul[aria-pressed="true"]');
    let geser = 0;
    for (let g = 0; g < this.jumlah; g++) {
      const j = (g / (this.jumlah - 1)) * 2 - 1;
      const sampai = jepit(tumbuh * 1.35 - (g / this.jumlah) * 0.35);
      const akhir = Math.max(1, Math.round((N - 1) * (1 - (1 - sampai) ** 3)));
      for (let i = 0; i < N; i++) {
        const o = (g * N + i) * 2;
        let [x, y] = rumus(j, i / (N - 1));
        if (this.asal) { x = campur(this.asal[o], x, pindah); y = campur(this.asal[o + 1], y, pindah); }
        if (k.kuat > 0.01) {
          // Garis menyibak pelan di sekitar kursor.
          const dx = x - k.x, dy = y - k.y, r = Math.hypot(dx, dy) || 1;
          const dorong = k.kuat * 26 * Math.exp(-((r / 95) ** 2));
          x += (dx / r) * dorong; y += (dy / r) * dorong;
        }
        this.titik[o] = x; this.titik[o + 1] = y;
      }
      let tuju = 1;
      if (aktif) {
        const n = Number(aktif.dataset.n), isi = Number(aktif.dataset.isi);
        tuju = Math.floor(((j + 1) / 2) * isi * 0.9999) === n ? 1 : 0.2;
      }
      const beda = tuju - this.sorot[g];
      this.sorot[g] += this.diam ? beda : beda * 0.14;
      geser = Math.max(geser, Math.abs(tuju - this.sorot[g]));

      c.globalAlpha = this.sorot[g];
      c.strokeStyle = g % 9 === 4 ? wc : (g / this.jumlah < 0.5 ? wa : wb);
      c.beginPath();
      const o = g * N * 2;
      c.moveTo(this.titik[o], this.titik[o + 1]);
      for (let i = 1; i < akhir; i++) {
        const a = o + i * 2;
        c.quadraticCurveTo(this.titik[a], this.titik[a + 1], (this.titik[a] + this.titik[a + 2]) / 2, (this.titik[a + 1] + this.titik[a + 3]) / 2);
      }
      c.stroke();
    }
    c.globalAlpha = 1;

    const bergerak = (this.asal ? umur < 0.8 : umur < 2) || Math.abs(tujuFase - this.fase) > 0.002 || Math.abs(k.tuju - k.kuat) > 0.01 || geser > 0.01;
    if (bergerak && !this.diam) this.bangun();
  };
}

export function mulai() {
  const diam = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const semua = [...document.querySelectorAll<HTMLCanvasElement>('canvas[data-untai]')].map((el) => new Untai(el, diam));
  const bangunkan = () => semua.forEach((u) => u.bangun());
  let terakhir: Untai | null = null; // diagram yang terakhir terlihat

  const pantau = new IntersectionObserver((daftar) => {
    for (const d of daftar) {
      const u = semua.find((x) => x.el === d.target)!;
      const baru = d.isIntersecting && !u.dekat;
      u.dekat = d.isIntersecting;
      if (baru && u.bentuk === 'arsitektur') {
        // Garis diagram lama berpindah menjadi diagram baru.
        if (terakhir && terakhir !== u && !terakhir.el.offsetWidth) { u.asal = terakhir.titik.slice(); u.mulai = 0; }
        terakhir = u;
      }
      u.bangun();
    }
  }, { rootMargin: '0px 0px -8% 0px' });
  semua.forEach((u) => {
    pantau.observe(u.el);
    new ResizeObserver(u.bangun).observe(u.el);
    if (diam) return;
    u.wadah.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const r = u.el.getBoundingClientRect();
      Object.assign(u.kursor, { x: e.clientX - r.left, y: e.clientY - r.top, tuju: 1 });
      u.bangun();
    }, { passive: true });
    u.wadah.addEventListener('pointerleave', () => { u.kursor.tuju = 0; u.bangun(); });
  });
  addEventListener('scroll', bangunkan, { passive: true });
  document.addEventListener('click', bangunkan);
  document.fonts.ready.then(bangunkan);
}
