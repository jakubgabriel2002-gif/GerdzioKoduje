/**
 * Generuje grafiki do public/:
 *  - og.png (1200×630) — obrazek do udostępnień,
 *  - favicon-32.png i apple-touch-icon.png (z public/favicon.svg).
 *
 * Uruchamiasz ręcznie, tylko gdy zmieniasz logo albo hasło na obrazku:
 *   npm run images
 * Wymaga Playwrighta z Chromium (jednorazowo: npx playwright install chromium).
 * Gotowe pliki są w repo, więc Cloudflare tego nie uruchamia.
 */
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
let playwright;
try {
  playwright = require('playwright');
} catch {
  console.error('Brak Playwrighta. Zainstaluj: npm i -D playwright && npx playwright install chromium');
  process.exit(1);
}

const root = resolve(import.meta.dirname, '..');
const pub = join(root, 'public');
const font = (w) =>
  pathToFileURL(join(root, `node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-ext-${w}-normal.woff2`)).href;
const fontLatin = (w) =>
  pathToFileURL(join(root, `node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-${w}-normal.woff2`)).href;

const ogHtml = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:JBM;font-weight:500;src:url(${fontLatin(500)})}
@font-face{font-family:JBM;font-weight:800;src:url(${fontLatin(800)})}
@font-face{font-family:JBM;font-weight:500;src:url(${font(500)});unicode-range:U+0100-024F}
@font-face{font-family:JBM;font-weight:800;src:url(${font(800)});unicode-range:U+0100-024F}
*{margin:0;box-sizing:border-box}
/* gradient łańcuchowy strony (czerń → zieleń), ziarno przeciw pasom */
body{width:1200px;height:630px;color:#F5F5F2;font-family:JBM,monospace;font-weight:500;position:relative;overflow:hidden;
background:linear-gradient(160deg,#0B0B0C 0%,#0A140E 22%,#071A10 40%,#0A2E1B 62%,#0C4426 82%,#0E5A32 100%);
padding:64px 80px;display:flex;flex-direction:column;justify-content:space-between}
body::after{content:'';position:absolute;inset:0;opacity:.07;pointer-events:none;
background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
.g{color:#22E07A}.top{display:flex;align-items:center;justify-content:space-between}
.logo{font-weight:800;font-size:96px;letter-spacing:-.04em;line-height:1}
.name{font-weight:800;font-size:40px;letter-spacing:-.04em}
h1{font-weight:800;font-size:84px;line-height:1.02;letter-spacing:-.055em}
h1 span{display:block}
.bottom{display:flex;justify-content:space-between;align-items:end;font-size:26px;color:rgba(245,245,242,.82)}
.cta{background:#22E07A;color:#09090B;font-weight:800;padding:12px 20px;border-radius:6px;letter-spacing:-.01em}
</style></head><body>
<div class="top"><div class="logo"><span class="g">&lt;/</span>G<span class="g">&gt;</span></div>
<div class="name">gerdzio<span class="g">koduje</span></div></div>
<h1><span>Agent AI przygotowuje.</span><span class="g">Ty decydujesz.</span></h1>
<div class="bottom"><div class="cta">Darmowa diagnoza agenta AI</div><div>gerdziokoduje.pl</div></div>
</body></html>`;

const browser = await playwright.chromium.launch();
try {
  // OG
  const og = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await og.setContent(ogHtml, { waitUntil: 'load' });
  await og.evaluate(() => document.fonts.ready);
  await og.screenshot({ path: join(pub, 'og.png') });
  console.log('✓ public/og.png');

  // Favicony PNG
  const svg = await readFile(join(pub, 'favicon.svg'), 'utf8');
  for (const [name, size] of [['favicon-32.png', 32], ['apple-touch-icon.png', 180]]) {
    const p = await browser.newPage({ viewport: { width: size, height: size } });
    // apple-touch-icon musi być nieprzezroczysty (iOS sam zaokrągla rogi)
    const bg = size > 32 ? 'background:#0B0B0C' : '';
    await p.setContent(`<style>*{margin:0}body{${bg}}svg{width:${size}px;height:${size}px;display:block}</style>${svg}`);
    await p.screenshot({ path: join(pub, name), omitBackground: size <= 32 });
    console.log(`✓ public/${name}`);
  }

} finally {
  await browser.close();
}
