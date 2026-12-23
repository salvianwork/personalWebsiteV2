import { defineConfig } from 'astro/config';

// SITE_URL dan BASE_PATH hanya perlu diisi saat deploy,
// misalnya BASE_PATH=/personalWebsiteV2 untuk GitHub Pages tanpa domain sendiri.
export default defineConfig({
  site: process.env.SITE_URL,
  base: process.env.BASE_PATH ?? '/',
});
