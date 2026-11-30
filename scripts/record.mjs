/**
 * Nagrania ekranu strony do rolek — sekwencje klatek PNG (bez wideo Playwrighta, które ma za niską jakość).
 *
 * Użycie:   npm run record                       (wszystkie klipy)
 *           npm run record -- demo-barber        (wybrane; filtr po nazwie)
 *           RECORD_BASE=http://localhost:4321 npm run record   (gotowy serwer podglądu)
 * Wynik:    recordings/<klip>/0001.png, 0002.png… + boxes.json, a jeśli jest ffmpeg:
 *           recordings/<klip>.mp4 i recordings.zip (MP4 + boxes.json).
 *
 * Każda klatka: window.scrollTo(0, y) z krzywą ease-in-out → zegar strony przesuwa się o 1/30 s
 * (Playwright clock: requestAnimationFrame, timery i animacje CSS idą krok w krok z klatkami, więc ruch
 * jest równy niezależnie od tego, jak długo trwa zrzut) → zrzut PNG.
 * Telefon: 390×844, deviceScaleFactor 3 (klatki 1170×2532), isMobile, hasTouch.
 */
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { chromium } from 'playwright';

const ROOT = resolve(import.meta.dirname, '..');
const OUT = join(ROOT, 'recordings');
const FPS = 30;
const VIEW = { width: 390, height: 844 };
const DSF = 3;
const BASE = process.env.RECORD_BASE || 'http://localhost:4321';

/**
 * Scenariusze. Czasy w sekundach. Kroki: { hold } albo { to, dur } (przewinięcie z ease-in-out).
 * `to`: liczba (px) albo nazwa celu z `targets`.
 * „strona-glowna” to /dla-firm/ — tam są hero, oferta i portfolio (adres / to ekran wyboru bez tych sekcji).
 */
const CLIPS = [
  {
    name: 'strona-glowna', url: '/dla-firm/',
    targets: { portfolio: '#portfolio' },
    boxes: { heading: 'main section:first-of-type h1' },
    steps: [{ hold: 0.5 }, { to: 'portfolio', dur: 3 }, { hold: 0.5 }],
  },
  ...['barber', 'fizjo'].map((slug) => ({
    name: `demo-${slug}`, url: `/demo/${slug}/firmowa/`,
    targets: { adres: '#kontakt .dc__list' }, // adres + telefon + godziny w jednym kadrze
    boxes: {
      heading: 'main section:first-of-type h1',
      address: '#kontakt .dc__list > div:first-child dd',
      call: 'main section:first-of-type .d-call',
      callBar: '.d-callbar .d-call',
    },
    // 0–2 s hero · 2–3,5 s przewinięcie do adresu i godzin · 1,5 s postoju · powrót na górę · postój na hero (razem 8 s)
    steps: [{ hold: 2 }, { to: 'adres', dur: 1.5 }, { hold: 1.5 }, { to: 0, dur: 1.5 }, { hold: 1.5 }],
  })),
];

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// ===== serwer podglądu: istniejący albo nowy =====
async function up(url) {
  try { return (await fetch(url)).ok; } catch { return false; }
}
let server = null;
if (!(await up(BASE + '/'))) {
  console.log('Brak serwera pod', BASE, '→ npm run build + podgląd…');
  execFileSync('npm', ['run', 'build'], { cwd: ROOT, stdio: 'inherit' });
  try { execFileSync('npx', ['astro', 'preview', 'stop'], { cwd: ROOT, stdio: 'ignore' }); } catch { /* nie działał */ }
  const port = new URL(BASE).port || '4321';
  server = spawn('npx', ['astro', 'preview', '--port', port], { cwd: ROOT, stdio: 'ignore' });
  for (let i = 0; i < 120 && !(await up(BASE + '/')); i++) await new Promise((r) => setTimeout(r, 500));
  if (!(await up(BASE + '/'))) throw new Error('Podgląd nie wystartował pod ' + BASE);
}

const filters = process.argv.slice(2);
const clips = CLIPS.filter((c) => !filters.length || filters.some((f) => c.name.includes(f)));
const browser = await chromium.launch({
  args: ['--hide-scrollbars', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
mkdirSync(OUT, { recursive: true });
const summary = [];

try {
  for (const clip of clips) {
    const dir = join(OUT, clip.name);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });

    const ctx = await browser.newContext({ viewport: VIEW, deviceScaleFactor: DSF, isMobile: true, hasTouch: true });
    await ctx.clock.install({ time: new Date('2026-12-03T11:00:00') });
    const page = await ctx.newPage();
    await page.addInitScript(() => {
      const css = `html{scroll-behavior:auto!important}
        /* bez mrugania (kursor „_”, karetki) */
        .cursor,.mini-caret,[class*="caret"],[class*="blink"]{animation:none!important;opacity:1!important}`;
      document.addEventListener('DOMContentLoaded', () => {
        const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
        document.querySelectorAll('img[loading="lazy"]').forEach((i) => (i.loading = 'eager'));
      });
      // animacje CSS zależne od czasu: zatrzymane i ustawiane na czas klatki (te od przewijania zostają przy przewijaniu)
      const seen = new WeakMap();
      let first = true;
      window.__recTime = (T) => {
        for (const a of document.getAnimations()) {
          if (a.timeline !== document.timeline) continue;
          // animacje obecne od wczytania (wejście hero itp.) traktujemy jak już zakończone — kadr od razu „gotowy”
          if (!seen.has(a)) seen.set(a, first ? T - 10000 : T);
          a.pause();
          a.currentTime = T - seen.get(a);
        }
        first = false;
      };
    });
    await page.goto(BASE + clip.url, { waitUntil: 'load' });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; }))));
    });
    await page.clock.runFor(1500); // strona „dochodzi do siebie” (np. logo 3D łapie ostrość)

    // pasek „Strona pokazowa…”: chowamy tylko, jeśli zasłania hero
    const bar = await page.evaluate(() => {
      const b = document.querySelector('.demo-bar');
      const hero = document.querySelector('main section');
      if (!b || !hero) return 'brak';
      const rb = b.getBoundingClientRect(), rh = hero.getBoundingClientRect();
      if (rb.bottom > rh.top + 1) { b.style.display = 'none'; return 'ukryty (zasłaniał hero)'; }
      return 'zostawiony (nie zasłania hero)';
    });

    // cele przewijania (z uwzględnieniem przyklejonego paska u góry, jeśli jest widoczny)
    const targets = await page.evaluate((t) => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const top = (document.querySelector('.demo-bar')?.offsetHeight ?? 0) || (document.querySelector('.site-header')?.offsetHeight ?? 0);
      const out = {};
      for (const [k, sel] of Object.entries(t)) {
        const el = document.querySelector(sel);
        if (!el) { out[k] = 0; continue; }
        // pozycja z układu strony (offsetTop), bez przesunięć z animacji wjazdu
        let y = 0;
        for (let n = el; n; n = n.offsetParent) y += n.offsetTop;
        out[k] = el ? Math.round(Math.min(max, Math.max(0, y - top - 24))) : 0;
      }
      return out;
    }, clip.targets);

    // ścieżka przewijania: y dla każdej klatki
    const ys = [];
    let y = 0;
    for (const s of clip.steps) {
      const n = Math.round((s.hold ?? s.dur) * FPS);
      const from = y, to = s.hold !== undefined ? y : typeof s.to === 'number' ? s.to : targets[s.to];
      for (let k = 1; k <= n; k++) ys.push(s.hold !== undefined ? y : from + (to - from) * ease(k / n));
      y = to;
    }

    const boxes = [];
    for (let i = 0; i < ys.length; i++) {
      const T = (i * 1000) / FPS;
      await page.evaluate(({ y, T }) => { window.scrollTo(0, y); window.__recTime(T); }, { y: Math.round(ys[i]), T });
      await page.clock.runFor(Math.round(1000 / FPS)); // klatka strony: requestAnimationFrame + timery
      const frame = String(i + 1).padStart(4, '0');
      await page.screenshot({ path: join(dir, `${frame}.png`), type: 'png' });
      const b = await page.evaluate(({ sel, dsf }) => {
        const out = {};
        for (const [k, s] of Object.entries(sel)) {
          const el = document.querySelector(s);
          if (!el) continue;
          // nagłówek i adres: ramka wokół samego tekstu (nie całej szerokości bloku); przyciski: cały przycisk
          let r = el.getBoundingClientRect();
          if (!el.matches('a, button')) {
            const range = document.createRange();
            range.selectNodeContents(el);
            const t = range.getBoundingClientRect();
            if (t.width && t.height) r = t;
          }
          const cs = getComputedStyle(el);
          if (!r.width || !r.height || cs.visibility === 'hidden' || cs.display === 'none') continue;
          const x0 = Math.max(0, r.left), y0 = Math.max(0, r.top);
          const x1 = Math.min(innerWidth, r.right), y1 = Math.min(innerHeight, r.bottom);
          if (x1 <= x0 || y1 <= y0) continue; // poza ekranem
          out[k] = {
            x: Math.round(x0 * dsf), y: Math.round(y0 * dsf),
            width: Math.round((x1 - x0) * dsf), height: Math.round((y1 - y0) * dsf),
            clipped: x0 !== r.left || y0 !== r.top || x1 !== r.right || y1 !== r.bottom,
          };
        }
        return out;
      }, { sel: clip.boxes, dsf: DSF });
      if (Object.keys(b).length) boxes.push({ frame: i + 1, file: `${frame}.png`, t: +(i / FPS).toFixed(3), boxes: b });
    }
    writeFileSync(join(dir, 'boxes.json'), JSON.stringify({
      clip: clip.name, url: clip.url, fps: FPS, size: { width: VIEW.width * DSF, height: VIEW.height * DSF },
      units: 'piksele zrzutu (CSS px × 3); pola przycięte do ekranu, clipped=true gdy element wystaje poza kadr',
      demoBar: bar, frames: boxes,
    }, null, 2));
    await ctx.close();
    summary.push({ name: clip.name, frames: ys.length, seconds: ys.length / FPS, bar });
    console.log(`✓ ${clip.name}: ${ys.length} klatek (${(ys.length / FPS).toFixed(1)} s), pasek demo: ${bar}`);
  }
} finally {
  await browser.close();
  if (server) { server.kill(); try { execFileSync('npx', ['astro', 'preview', 'stop'], { cwd: ROOT, stdio: 'ignore' }); } catch { /* */ } }
}

// ===== MP4 + ZIP =====
let hasFfmpeg = true;
try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); } catch { hasFfmpeg = false; }
const zipItems = [];
for (const s of summary) {
  if (hasFfmpeg) {
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', '%04d.png', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', `../${s.name}.mp4`], { cwd: join(OUT, s.name) });
    zipItems.push(`${s.name}.mp4`);
  } else zipItems.push(s.name);
  zipItems.push(join(s.name, 'boxes.json'));
}
const zip = join(ROOT, 'recordings.zip');
rmSync(zip, { force: true });
execFileSync('zip', ['-q', '-r', zip, ...new Set(zipItems)], { cwd: OUT });
console.log(`\nZIP: ${zip} (${(statSync(zip).size / 1e6).toFixed(1)} MB)`);
for (const s of summary) {
  const mp4 = join(OUT, `${s.name}.mp4`);
  console.log(`  ${s.name}${existsSync(mp4) ? '.mp4' : '/'}  ${s.seconds.toFixed(2)} s  (${s.frames} kl.)`);
}
