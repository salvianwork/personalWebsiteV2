# Personal Website V2

Portofolio presales dengan konsep benang kusut: lima benang yang terurai menjadi arsitektur solusi selagi halaman digulir. Dibuat dengan Astro, hasilnya HTML statis.

```sh
npm install
npm run dev      # pratinjau lokal
npm run build    # hasil di dist/
```

- `src/data/profil.ts`: nama, kontak, keahlian, pengalaman, dan status draf.
- `src/data/skenario.ts`: isi tiga skenario dan diagramnya.
- `src/scripts/benang.ts`: animasi benang di kanvas. Bentuknya mengikuti elemen `[data-benang]`.
- `.env`: `PUBLIC_NAMA` dan `PUBLIC_LINKEDIN`, tidak ikut ter-commit karena repo ini publik.

Selama `draf` bernilai `true`, situs meminta mesin pencari untuk tidak mengindeksnya.
