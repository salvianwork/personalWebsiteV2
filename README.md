# Personal Website V2

Portofolio presales solution architect: kartu bento yang saling terhubung dengan diagram solusi yang bisa ditelusuri, latihan merancang, dan tiga skenario. Dibuat dengan Astro, hasilnya HTML statis.

```sh
npm install
npm run dev      # pratinjau lokal
npm run build    # hasil di dist/
```

- `src/data/profil.ts`: nama, kontak, keahlian, pengalaman, dan status draf.
- `src/data/skenario.ts`: isi tiga skenario dan diagramnya.
- `.env`: `PUBLIC_NAMA` dan `PUBLIC_LINKEDIN`, tidak ikut ter-commit karena repo ini publik.

Selama `draf` bernilai `true`, situs meminta mesin pencari untuk tidak mengindeksnya.
