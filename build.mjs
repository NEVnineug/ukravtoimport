#!/usr/bin/env node
// Статичний генератор сайту УкрАвтоІмпорт. Запуск: node build.mjs  → результат у ./docs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { layout } from './src/lib/ui.mjs';
import { SITE } from './src/lib/site.mjs';
import home from './src/pages/home.mjs';
import catalog from './src/pages/catalog.mjs';
import services from './src/pages/services.mjs';
import business from './src/pages/business.mjs';
import company from './src/pages/company.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(ROOT, 'src');
const OUT = path.join(ROOT, process.env.OUT_DIR || 'docs');
const VER = Date.now().toString(36);

/* ---------- data ---------- */
const cars = JSON.parse(fs.readFileSync(path.join(SRC, 'data/cars.json'), 'utf8'));
for (const c of cars) c.cover = fs.existsSync(path.join(SRC, 'assets/cars', `${c.id}.webp`));
const onlyCars = cars.filter((c) => c.cat === 'car');
const counts = {
  cars: onlyCars.length,
  stock: onlyCars.filter((c) => c.status === 'stock').length,
  transit: onlyCars.filter((c) => c.status === 'transit').length,
  order: onlyCars.filter((c) => c.status === 'order').length,
  promo: onlyCars.filter((c) => c.status === 'promo').length,
  ev: onlyCars.filter((c) => c.engine === 'ev').length,
  hybrid: onlyCars.filter((c) => c.engine === 'hybrid').length,
  new: onlyCars.filter((c) => c.cond === 'new').length,
  used: onlyCars.filter((c) => c.cond === 'used').length,
  chargers: cars.filter((c) => c.cat === 'charger').length,
};
const seo = {};
for (const f of fs.readdirSync(path.join(SRC, 'content/seo'))) seo[f.replace('.html', '')] = fs.readFileSync(path.join(SRC, 'content/seo', f), 'utf8');

const RANK = { stock: 0, promo: 1, transit: 2, order: 3 };
const S = {
  cars,
  onlyCars,
  counts,
  seo,
  byId: Object.fromEntries(cars.map((c) => [c.id, c])),
  rec: (list) => [...list].sort((a, b) => (RANK[a.status] ?? 9) - (RANK[b.status] ?? 9) || String(b.modified).localeCompare(String(a.modified))),
  fresh: (list) => [...list].sort((a, b) => String(b.modified).localeCompare(String(a.modified))),
};
// "живі" фото першими: авто з фото вище за авто без фото
S.withPhotoFirst = (list) => [...list].sort((a, b) => Number(b.cover) - Number(a.cover));

/* ---------- pages ---------- */
const pages = [...home(S), ...catalog(S), ...services(S), ...business(S), ...company(S)];

/* ---------- output ---------- */
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const copyDir = (from, to) => {
  fs.mkdirSync(to, { recursive: true });
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, e.name), b = path.join(to, e.name);
    e.isDirectory() ? copyDir(a, b) : fs.copyFileSync(a, b);
  }
};
copyDir(path.join(SRC, 'assets'), path.join(OUT, 'assets'));
copyDir(path.join(SRC, 'api'), path.join(OUT, 'api'));

// дані для клієнтського каталогу (полегшені)
fs.mkdirSync(path.join(OUT, 'assets/data'), { recursive: true });
fs.writeFileSync(
  path.join(OUT, 'assets/data/catalog.json'),
  JSON.stringify(
    cars.map((c) => ({
      id: c.id, slug: c.slug, name: c.name, cat: c.cat, status: c.status, cond: c.cond, engine: c.engine, brand: c.brand, model: c.model,
      body: c.body, drive: c.drive, year: c.year, price: c.price, range: c.range, mileage: c.mileage, photos: c.photos, cover: c.cover,
      power: c.power, current: c.current, mod: c.modified,
    })),
  ),
);

const sitemap = [];
for (const p of pages) {
  const depth = p.path ? p.path.split('/').filter(Boolean).length : 0;
  const r = p.absRoot ? process.env.BASE_PATH || '/' : depth ? '../'.repeat(depth) : './';
  const ctx = { r, path: p.path, counts, schema: [], ver: VER, nav: p.nav, S };
  const res = p.render(ctx);
  const html = layout(ctx, { title: p.title, description: p.description, body: res.body ?? res, ogImage: p.ogImage, noindex: p.noindex });
  const file = p.file ? path.join(OUT, p.file) : path.join(OUT, p.path, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  if (!p.noindex) sitemap.push(`${SITE.domain}/${p.path}`);
}

fs.writeFileSync(
  path.join(OUT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`,
);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE.domain}/sitemap.xml\n`);
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
console.log(`Built ${pages.length} pages → ${path.relative(ROOT, OUT)}/ (cars: ${counts.cars}, chargers: ${counts.chargers})`);
