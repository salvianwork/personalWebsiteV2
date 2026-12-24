# Personal Website V2

Portofolio presales bergaya tenang: huruf humanis, warna beri, dan untaian garis tipis yang membentuk diagram solusi. Dibuat dengan Astro, hasilnya HTML statis.

```sh
npm install
npm run dev      # pratinjau lokal
npm run build    # hasil di dist/
```

- `src/data/profil.ts`: nama, kontak, keahlian, pengalaman, dan status draf.
- `src/data/skenario.ts`: isi tiga skenario dan diagramnya.
- `src/scripts/untai.ts`: untaian garis di kanvas. Bentuknya dipilih lewat `data-untai`.
- `.env`: `PUBLIC_NAMA` dan `PUBLIC_LINKEDIN`, tidak ikut ter-commit karena repo ini publik.

Selama `draf` bernilai `true`, situs meminta mesin pencari untuk tidak mengindeksnya.
