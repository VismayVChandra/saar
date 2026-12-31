import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

interface ResolvedLike {
  base: string;
  root: string;
  build: { outDir: string };
}

/** Absolute output directory for the resolved config (handles `--outDir` too). */
function outDirOf(config: ResolvedLike): string {
  return path.isAbsolute(config.build.outDir)
    ? config.build.outDir
    : path.resolve(config.root, config.build.outDir);
}

/**
 * GitHub Pages serves `404.html` for any unknown path. Our 404 page bounces the
 * visitor back to the app shell, passing the requested route in `?redirect=`.
 * Public files are copied verbatim by Vite, so this tiny plugin fills in
 * `%BASE_URL%` inside the built `404.html` to match the configured base.
 */
function fillBaseIn404() {
  let base = '/';
  let outDir = '';
  return {
    name: 'sara-fill-base-in-404',
    apply: 'build' as const,
    configResolved(config: ResolvedLike) {
      base = config.base;
      outDir = outDirOf(config);
    },
    closeBundle() {
      const file = path.resolve(outDir, '404.html');
      if (!fs.existsSync(file)) return;
      const html = fs.readFileSync(file, 'utf8');
      fs.writeFileSync(file, html.replaceAll('%BASE_URL%', base), 'utf8');
    },
  };
}

/**
 * The service worker (public/sw.js) precaches the whole app so it opens offline
 * after the first visit — including hashed scripts, styles, fonts and lazy page
 * chunks. Those file names are only known after the build, so this plugin writes
 * them into `sw.js` (and a build id that versions the cache). Whenever the asset
 * hashes change, sw.js changes, which makes the browser install the new worker
 * and clean up the previous cache.
 */
function serviceWorkerManifest() {
  let base = '/';
  let outDir = '';
  return {
    name: 'sara-sw-manifest',
    apply: 'build' as const,
    configResolved(config: ResolvedLike) {
      base = config.base;
      outDir = outDirOf(config);
    },
    closeBundle() {
      const swFile = path.resolve(outDir, 'sw.js');
      const assetsDir = path.resolve(outDir, 'assets');
      if (!fs.existsSync(swFile) || !fs.existsSync(assetsDir)) return;
      const files = fs
        .readdirSync(assetsDir)
        .filter((file) => /\.(?:js|css|woff2?|png|svg|jpe?g|webp|ico|txt)$/i.test(file))
        .sort();
      if (files.length === 0) return;
      const urls = files.map((file) => `${base}assets/${file}`);
      const buildId = crypto.createHash('sha256').update(files.join('|')).digest('hex').slice(0, 10);
      const sw = fs
        .readFileSync(swFile, 'utf8')
        .replace('/*__SARA_BUILD_ASSETS__*/[]', JSON.stringify(urls))
        .replace("/*__SARA_BUILD_ID__*/'dev'", JSON.stringify(buildId));
      fs.writeFileSync(swFile, sw, 'utf8');
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  const base = env.VITE_BASE_PATH || '/';
  return {
    base,
    plugins: [react(), tailwindcss(), fillBaseIn404(), serviceWorkerManifest()],
    build: {
      target: 'es2022',
      cssCodeSplit: true,
      chunkSizeWarningLimit: 900,
    },
  };
});
