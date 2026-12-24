// Lima benang yang sama menemani seluruh halaman. Bentuknya mengikuti elemen [data-benang]:
//   kusut -> longgar -> arsitektur -> sejajar -> kepang -> gulung
// Posisi dihitung dari letak elemen di layar, jadi benang selalu menempel pada isinya.

const WARNA = ['#ff4a26', '#3d5afe', '#ffb71b', '#19b98a', '#b79bff'];
const K = WARNA.length;
const N = 340; // titik per benang
const TAU = Math.PI * 2;

type Titik = Float32Array; // x, y, z berurutan
type Keadaan = { el: HTMLElement; bentuk: string; f: number };

const jepit = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const halus = (v: number) => { const x = jepit(v); return x * x * (3 - 2 * x); };
const gelapkan = (hex: string, n: number) =>
  `rgb(${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * n)).join()})`;

export function mulai(kanvas: HTMLCanvasElement) {
  const c = kanvas.getContext('2d');
  if (!c) return;
  const diam = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Tiga tingkat gelap terang per warna, dari belakang ke depan.
  const rona = WARNA.map((w) => [0.55, 0.78, 1].map((n) => ({ isi: gelapkan(w, n), tepi: gelapkan(w, n * 0.62) })));
  const pos: Titik[] = WARNA.map(() => new Float32Array(N * 3));
  const calon: Titik[] = WARNA.map(() => new Float32Array(N * 3));
  const geser = WARNA.map(() => new Float32Array(N * 2)); // simpangan pegas
  const laju = WARNA.map(() => new Float32Array(N * 2));
  let vw = 0, vh = 0, tebal = 13;
  let putar = 0, dorong = diam ? 0 : 2.4; // putaran awal yang mereda
  let penunjuk = { x: -999, y: -999 };
  let pegang: { x: number; y: number; bobot: Float32Array[] } | null = null;
  let mulaiPada = 0, terakhir = 0, jalan = false, tampak = '';

  function ukuran() {
    vw = innerWidth; vh = innerHeight;
    tebal = vw < 700 ? 9 : 13;
    const d = Math.min(devicePixelRatio || 1, vw < 700 ? 2 : 1.75);
    kanvas.width = Math.round(vw * d);
    kanvas.height = Math.round(vh * d);
    c!.setTransform(d, 0, 0, d, 0, 0);
    bangun();
  }

  /** Bentuk yang terlihat sekarang beserta seberapa jauh benang sudah berpindah ke sana. */
  function keadaan(t: number): Keadaan[] {
    const hasil: Keadaan[] = [];
    for (const el of document.querySelectorAll<HTMLElement>('[data-benang]')) {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      for (const bentuk of el.dataset.benang!.split(' ')) {
        let f: number;
        if (bentuk === 'longgar') {
          // Terurai pelan selama bagian yang tertahan digulir.
          const b = el.closest<HTMLElement>('[data-tahan]')!.getBoundingClientRect();
          f = jepit(-b.top / Math.max(1, b.height - vh) * 1.12);
        } else if (el.dataset.muat !== undefined && bentuk === 'arsitektur') {
          f = diam ? 1 : jepit((t - mulaiPada - 500) / 1500); // terurai sendiri saat halaman dibuka
        } else {
          f = jepit((vh - r.top) / (vh * 0.62));
        }
        if (!hasil.length) f = 1;
        hasil.push({ el, bentuk, f: diam ? Math.round(f) : f });
      }
    }
    return hasil;
  }

  const bentukBenang: Record<string, (el: HTMLElement, k: number, o: Titik) => void> = {
    kusut(el, k, o) {
      const r = el.getBoundingClientRect();
      const R = Math.min(r.width * 0.5, r.height * 0.47);
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const label = el.querySelectorAll<HTMLElement>('.label')[k]?.getBoundingClientRect();
      const [a, b] = [[3, 7], [4, 5], [5, 3], [2, 7], [3, 5]][k];
      const cos = Math.cos(putar), sin = Math.sin(putar);
      for (let i = 0; i < N; i++) {
        const t = i / (N - 1), s = t * TAU;
        let x = 0.6 * Math.sin(a * s + k) + 0.42 * Math.sin(b * s + k * 2.1);
        const y = 0.62 * Math.sin((b - 1) * s + k * 1.3) + 0.38 * Math.cos((a + 1) * s + k);
        let z = 0.6 * Math.cos(a * s + k * 0.7) + 0.4 * Math.sin((b + 1) * s);
        const p = Math.hypot(x, y, z) || 1, rad = Math.tanh(p * 1.5) * (0.9 + 0.1 * Math.sin(k + s * 2)) / p;
        [x, z] = [x * cos - z * sin, x * sin + z * cos];
        const skala = 1 + z * rad * 0.22;
        let px = cx + x * rad * R * skala, py = cy + y * rad * R * skala;
        if (label?.width) {
          const w = halus(t / 0.13);
          const lx = label.left + label.width / 2, ly = label.top + label.height / 2;
          px = lx + (px - lx) * w; py = ly + (py - ly) * w;
        }
        o[i * 3] = px; o[i * 3 + 1] = py; o[i * 3 + 2] = z * rad;
      }
    },
    longgar(el, k, o) {
      const r = el.getBoundingClientRect();
      for (let i = 0; i < N; i++) {
        const t = i / (N - 1), s = t * TAU;
        o[i * 3] = r.left + r.width * (t * 1.06 - 0.03) + Math.sin(s * 2 + k * 2) * r.width * 0.05;
        o[i * 3 + 1] = r.top + r.height * (0.5 + (k - 2) * 0.13 + 0.15 * Math.sin(s * 1.25 + k * 1.9));
        o[i * 3 + 2] = Math.sin(s * 2 + k * 2.4) * 0.7;
      }
    },
    arsitektur(el, k, o) {
      const kolom: DOMRect[][] = [];
      for (const n of el.querySelectorAll<HTMLElement>('.simpul')) (kolom[Number(n.dataset.k)] ??= []).push(n.getBoundingClientRect());
      const tegak = vw <= 700; // sama dengan batas di global.css
      const lajur = (k - 2) * tebal * 1.12;
      const titik = kolom.map((isi) => { const n = isi[k % isi.length]; return [n.left + n.width / 2, n.top + n.height / 2]; });
      const ruas = titik.length - 1;
      for (let i = 0; i < N; i++) {
        const u = (i / (N - 1)) * ruas, h = Math.min(ruas - 1, Math.floor(u)), t = u - h;
        const [ax, ay] = titik[h], [bx, by] = titik[h + 1];
        const lurus = t, belok = halus((t - 0.18) / 0.64);
        o[i * 3] = tegak ? ax + (bx - ax) * belok + lajur : ax + (bx - ax) * lurus;
        o[i * 3 + 1] = tegak ? ay + (by - ay) * lurus : ay + (by - ay) * belok + lajur;
        o[i * 3 + 2] = 0.6 + k * 0.01;
      }
    },
    sejajar(el, k, o) {
      const r = el.children[k].getBoundingClientRect();
      for (let i = 0; i < N; i++) {
        const t = i / (N - 1);
        o[i * 3] = -30 + (vw + 60) * t;
        o[i * 3 + 1] = r.bottom + Math.sin(t * Math.PI) * 5;
        o[i * 3 + 2] = 0.6;
      }
    },
    kepang(el, k, o) {
      const r = el.getBoundingClientRect();
      const atas = Math.max(r.top, -80), bawah = Math.max(atas + 1, Math.min(r.bottom, vh + 80));
      const A = Math.min(r.width / 2 - tebal / 2, tebal * 2.5), f = TAU / (tebal * 22);
      for (let i = 0; i < N; i++) {
        const y = atas + ((bawah - atas) * i) / (N - 1), s = (y - r.top) * f + (TAU * k) / K;
        o[i * 3] = r.left + r.width / 2 + Math.sin(s) * A;
        o[i * 3 + 1] = y;
        o[i * 3 + 2] = Math.sin(s * 2) * 0.55;
      }
    },
    gulung(el, k, o) {
      const r = el.getBoundingClientRect();
      const R = Math.min(r.width, r.height) * 0.44, cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const tuju = document.querySelector<HTMLElement>('.kontak .tombol')?.getBoundingClientRect();
      const miring = (k * Math.PI) / K + 0.3, cm = Math.cos(miring), sm = Math.sin(miring);
      const rebah = 0.5 + k * 0.13, cr = Math.cos(rebah), sr = Math.sin(rebah);
      for (let i = 0; i < N; i++) {
        const t = i / (N - 1);
        const lintang = (jepit(t / 0.93) - 0.5) * 1.7, s = t * TAU * 6;
        const x0 = Math.cos(lintang) * Math.cos(s), z0 = Math.cos(lintang) * Math.sin(s), y0 = Math.sin(lintang);
        const y1 = y0 * cr - z0 * sr, z1 = y0 * sr + z0 * cr;
        let px = cx + (x0 * cm - y1 * sm) * R, py = cy + (x0 * sm + y1 * cm) * R, z = z1;
        // Satu ujung benang keluar dari gulungan menuju tombol kontak.
        if (k === 0 && t > 0.9 && tuju?.width && tuju.right < r.left) {
          const w = halus((t - 0.9) / 0.1), tx = tuju.right - 8, ty = tuju.top + tuju.height / 2;
          px += (tx - px) * w; py += (ty - py) * w + Math.sin(w * Math.PI) * 46; z = Math.max(z, 0.2) * (1 - w) + 0.9 * w;
        }
        o[i * 3] = px; o[i * 3 + 1] = py; o[i * 3 + 2] = z;
      }
    },
  };

  function hitung(daftar: Keadaan[]) {
    // Cukup mulai dari keadaan terakhir yang sudah penuh.
    let awal = 0;
    daftar.forEach((d, i) => { if (d.f >= 1) awal = i; });
    for (let k = 0; k < K; k++) {
      bentukBenang[daftar[awal].bentuk](daftar[awal].el, k, pos[k]);
      for (const d of daftar.slice(awal + 1)) {
        if (d.f <= 0) continue;
        bentukBenang[d.bentuk](d.el, k, calon[k]);
        for (let i = 0; i < N; i++) {
          const w = halus(d.f * 1.5 - k * 0.07 - (i / N) * 0.2);
          for (let s = 0; s < 3; s++) pos[k][i * 3 + s] += (calon[k][i * 3 + s] - pos[k][i * 3 + s]) * w;
        }
      }
    }
  }

  /** Pegas untuk tarikan, petikan, dan perpindahan antar rancangan. */
  function pegas(dt: number) {
    let tenaga = 0;
    for (let k = 0; k < K; k++) {
      const g = geser[k], v = laju[k], bobot = pegang?.bobot[k];
      for (let i = 0; i < N; i++) {
        const w = bobot?.[i] ?? 0;
        const tx = w * (penunjuk.x - (pegang?.x ?? 0)), ty = w * (penunjuk.y - (pegang?.y ?? 0));
        for (const [s, tuju] of [[0, tx], [1, ty]] as const) {
          const j = i * 2 + s;
          v[j] = (v[j] + (tuju - g[j]) * 150 * dt) * Math.exp(-7.5 * dt);
          g[j] += v[j] * dt;
          tenaga = Math.max(tenaga, Math.abs(v[j]), Math.abs(g[j] - tuju));
        }
      }
    }
    return tenaga;
  }

  function lukis(daftar: Keadaan[]) {
    c!.clearRect(0, 0, vw, vh);
    c!.lineCap = 'round';
    c!.lineJoin = 'round';
    const pita = [...document.querySelectorAll<HTMLElement>('[data-gelap]')].map((e) => e.getBoundingClientRect());
    const X = (k: number, i: number) => pos[k][i * 3] + geser[k][i * 2];
    const Y = (k: number, i: number) => pos[k][i * 3 + 1] + geser[k][i * 2 + 1];
    const potong: { k: number; i: number; z: number }[] = [];
    for (let k = 0; k < K; k++) {
      for (let i = 0; i < N - 1; i += 2) {
        const y = Y(k, i);
        if (y > -60 && y < vh + 60) potong.push({ k, i, z: pos[k][i * 3 + 2] });
      }
    }
    potong.sort((a, b) => a.z - b.z);

    const akhir = daftar[daftar.length - 1];
    const bola = akhir.bentuk === 'gulung' && akhir.f > 0.85 ? akhir.el.getBoundingClientRect() : null;
    let inti = !bola;
    for (const { k, i, z } of potong) {
      if (!inti && z >= 0) { inti = true; lukisInti(bola!, (akhir.f - 0.85) / 0.15); }
      const w = tebal * (1 + z * 0.24);
      const nada = rona[k][z < -0.35 ? 0 : z < 0.2 ? 1 : 2];
      const y0 = Y(k, i);
      const akhirI = Math.min(N - 1, i + 2);
      const jalur = () => {
        c!.beginPath();
        c!.moveTo(X(k, i), y0);
        for (let n = i + 1; n <= akhirI; n++) c!.lineTo(X(k, n), Y(k, n));
      };
      const gelap = pita.some((p) => y0 > p.top && y0 < p.bottom);
      jalur();
      c!.strokeStyle = gelap ? 'rgba(0,0,0,.42)' : 'rgba(40,24,30,.16)';
      c!.lineWidth = w + 5; c!.stroke();
      c!.strokeStyle = nada.tepi; c!.lineWidth = w; c!.stroke();
      c!.strokeStyle = nada.isi; c!.lineWidth = w * 0.74; c!.stroke();
      // Pilinan benang.
      const dx = X(k, akhirI) - X(k, i), dy = Y(k, akhirI) - y0, p = Math.hypot(dx, dy) || 1;
      const ux = dx / p, uy = dy / p, q = w * 0.3;
      c!.beginPath();
      for (let s = 0; s < p; s += tebal * 0.62) {
        const mx = X(k, i) + ux * s, my = y0 + uy * s;
        c!.moveTo(mx - uy * q - ux * q * 0.8, my + ux * q - uy * q * 0.8);
        c!.lineTo(mx + uy * q + ux * q * 0.8, my - ux * q + uy * q * 0.8);
      }
      c!.strokeStyle = nada.tepi; c!.lineWidth = 1.3; c!.stroke();
    }
    mata(daftar);
  }

  function lukisInti(r: DOMRect, a: number) {
    c!.globalAlpha = jepit(a);
    c!.fillStyle = '#2b2026';
    c!.beginPath();
    c!.arc(r.left + r.width / 2, r.top + r.height / 2, Math.min(r.width, r.height) * 0.43, 0, TAU);
    c!.fill();
    c!.globalAlpha = 1;
  }

  /** Sepasang mata: bingung saat kusut, tenang saat tergulung rapi. */
  function mata(daftar: Keadaan[]) {
    daftar.forEach((d, i) => {
      if (d.bentuk !== 'kusut' && d.bentuk !== 'gulung') return;
      const a = jepit(d.f * 3 - 2) * jepit(1 - (daftar[i + 1]?.f ?? 0) * 3.2);
      if (a <= 0) return;
      const r = d.el.getBoundingClientRect(), R = Math.min(r.width, r.height) * 0.075;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      c!.globalAlpha = a;
      for (const sisi of [-1, 1]) {
        const ex = cx + sisi * R * 1.12, ey = cy - R * 0.2;
        c!.fillStyle = '#fff';
        c!.beginPath(); c!.arc(ex, ey, R, 0, TAU); c!.fill();
        c!.lineWidth = R * 0.14; c!.strokeStyle = '#191216'; c!.stroke();
        if (d.bentuk === 'gulung') {
          c!.lineWidth = R * 0.22;
          c!.beginPath(); c!.arc(ex, ey + R * 0.2, R * 0.46, Math.PI * 1.1, Math.PI * 1.9); c!.stroke();
        } else {
          const s = Math.atan2(penunjuk.y - ey, penunjuk.x - ex), jauh = penunjuk.x < -900 ? 0 : R * 0.42;
          c!.fillStyle = '#191216';
          c!.beginPath(); c!.arc(ex + Math.cos(s) * jauh, ey + Math.sin(s) * jauh, R * 0.44, 0, TAU); c!.fill();
        }
      }
      c!.globalAlpha = 1;
    });
  }

  function bingkai(t: number) {
    const dt = Math.min(0.033, (t - terakhir) / 1000 || 0.016);
    terakhir = t;
    dorong *= Math.exp(-0.8 * dt);
    putar += dorong * dt;
    const daftar = keadaan(t);
    if (!daftar.length) { c!.clearRect(0, 0, vw, vh); jalan = false; return; }

    // Ganti rancangan: benang meluncur dari letak lamanya.
    const kini = daftar.map((d) => d.el.id).join();
    const lama = tampak && tampak !== kini ? pos.map((p) => p.slice()) : null;
    tampak = kini;
    hitung(daftar);
    if (lama && !diam) {
      for (let k = 0; k < K; k++) for (let i = 0; i < N; i++) {
        geser[k][i * 2] += lama[k][i * 3] - pos[k][i * 3];
        geser[k][i * 2 + 1] += lama[k][i * 3 + 1] - pos[k][i * 3 + 1];
      }
    }
    const tenaga = diam ? 0 : pegas(dt);
    lukis(daftar);

    const tahan = document.querySelector<HTMLElement>('[data-tahan]');
    const longgar = daftar.find((d) => d.bentuk === 'longgar');
    if (tahan && longgar) {
      tahan.querySelectorAll('.tanya li').forEach((li, i) => li.classList.toggle('nyala', longgar.f > i * 0.3 + 0.02));
    }
    for (const d of daftar) if (d.bentuk === 'arsitektur') d.el.classList.toggle('siap', d.f > 0.55);

    const memuat = daftar.some((d) => d.el.dataset.muat !== undefined && d.bentuk === 'arsitektur' && d.f < 1);
    jalan = tenaga > 0.4 || dorong > 0.02 || memuat || !!pegang;
    if (jalan) requestAnimationFrame(bingkai);
  }
  function bangun() {
    if (jalan) return;
    jalan = true;
    terakhir = performance.now();
    requestAnimationFrame(bingkai);
  }

  let gulirLama = scrollY;
  addEventListener('scroll', () => {
    if (!diam) putar += (scrollY - gulirLama) * 0.0011;
    gulirLama = scrollY;
    bangun();
  }, { passive: true });
  addEventListener('resize', ukuran);
  document.addEventListener('change', bangun);
  addEventListener('hashchange', () => { mulaiPada = performance.now(); requestAnimationFrame(bangun); });

  addEventListener('pointermove', (e) => {
    const dx = e.clientX - penunjuk.x, dy = e.clientY - penunjuk.y;
    const baru = penunjuk.x < -900;
    penunjuk = { x: e.clientX, y: e.clientY };
    if (!baru && !diam && !pegang) {
      // Memetik benang yang dilewati kursor.
      for (let k = 0; k < K; k++) for (let i = 0; i < N; i++) {
        const j = Math.hypot(pos[k][i * 3] - e.clientX, pos[k][i * 3 + 1] - e.clientY);
        if (j < 64) {
          const w = (1 - j / 64) * 5;
          laju[k][i * 2] += jepit(dx, -40, 40) * w;
          laju[k][i * 2 + 1] += jepit(dy, -40, 40) * w;
        }
      }
    }
    bangun();
  }, { passive: true });
  addEventListener('pointerdown', (e) => {
    if (diam || (e.target as Element).closest('a, button, input, label, summary')) return;
    let dekat = 46, kk = -1, ii = 0;
    for (let k = 0; k < K; k++) for (let i = 0; i < N; i++) {
      const j = Math.hypot(pos[k][i * 3] - e.clientX, pos[k][i * 3 + 1] - e.clientY);
      if (j < dekat) { dekat = j; kk = k; ii = i; }
    }
    if (kk < 0) return;
    if (e.pointerType === 'mouse') e.preventDefault();
    penunjuk = { x: e.clientX, y: e.clientY };
    pegang = {
      x: e.clientX, y: e.clientY,
      bobot: pos.map((p, k) => Float32Array.from({ length: N }, (_, i) => {
        if (k === kk) return Math.exp(-(((i - ii) / 22) ** 2));
        const j = Math.hypot(p[i * 3] - e.clientX, p[i * 3 + 1] - e.clientY); // benang lain ikut terseret sedikit
        return 0.4 * Math.exp(-((j / 70) ** 2));
      })),
    };
    bangun();
  });
  for (const lepas of ['pointerup', 'pointercancel', 'blur']) addEventListener(lepas, () => { pegang = null; bangun(); });

  mulaiPada = performance.now();
  ukuran();
}
