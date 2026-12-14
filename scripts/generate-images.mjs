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
body{width:1200px;height:630px;background:#0B0B0C;color:#F5F5F2;font-family:JBM,monospace;font-weight:500;
background-image:linear-gradient(rgba(34,224,122,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(34,224,122,.08) 1px,transparent 1px);
background-size:48px 48px;padding:72px 80px;display:flex;flex-direction:column;justify-content:space-between}
.g{color:#22E07A}.top{display:flex;align-items:center;justify-content:space-between}
.logo{font-weight:800;font-size:120px;letter-spacing:-.04em;line-height:1}
.name{font-weight:800;font-size:44px;letter-spacing:-.03em}
h1{font-weight:800;font-size:62px;line-height:1.12;letter-spacing:-.02em;max-width:1000px}
.bottom{display:flex;justify-content:space-between;align-items:end;font-size:28px;color:#A8A8A3}
</style></head><body>
<div class="top"><div class="logo"><span class="g">&lt;/</span>G<span class="g">&gt;</span></div>
<div class="name">gerdzio<span class="g">koduje</span></div></div>
<h1>Agent AI pisze szkice odpowiedzi. Ty zatwierdzasz.</h1>
<div class="bottom"><div><span class="g">&gt;</span> buduję aplikacje z AI<span class="g">_</span></div><div>gerdziokoduje.pl</div></div>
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
