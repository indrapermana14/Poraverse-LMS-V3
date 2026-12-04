import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// /[versi]/[halaman] membuka tampilan versi lama dari folder [versi]/ (lihat
// scripts/build-snapshots.mjs). File yang ada dilayani biasa; halaman lain
// diarahkan ke index.html versi itu. Di Vercel aturan yang sama ada di vercel.json.
const VERSION_PATH = /^\/(\d+\.\d+\.\d+)(?:\/|$)/;
function versionSnapshots() {
  const handler = (dir) => (req, res, next) => {
    const path = decodeURIComponent((req.url || '').split('?')[0]);
    const m = path.match(VERSION_PATH);
    if (!m) return next();
    const file = join(dir, path);
    if (existsSync(file) && statSync(file).isFile()) return next();
    const index = join(dir, m[1], 'index.html');
    if (!existsSync(index)) return next();
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.end(readFileSync(index));
  };
  return {
    name: 'version-snapshots',
    // Kurung kurawal disengaja: nilai kembalian hook ini dianggap Vite sebagai post-hook.
    configureServer(server) {
      server.middlewares.use(handler(server.config.publicDir));
    },
    configurePreviewServer(server) {
      server.middlewares.use(handler(server.config.build.outDir));
    },
  };
}

export default defineConfig({
  plugins: [react(), versionSnapshots()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: { port: 5173 },
});
