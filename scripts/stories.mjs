/**
 * Filmy do relacji (Instagram Stories, 1080×1920, 30 kl./s) z najlepszymi momentami każdego dema.
 *
 * Użycie:  npm run build && npm run stories            (wszystkie 10)
 *          npm run stories -- barber-firmowa fizjo      (tylko wybrane; filtr po nazwie)
 * Wynik:   stories/<firma>-<wersja>.mp4   (folder jest w .gitignore)
 *
 * Jak to działa:
 *  - strona dema jest otwierana w „telefonie” 390×693 i nagrywana KLATKA PO KLATCE: przewijanie i czas
 *    (animacje CSS, timery JS) są ustawiane ręcznie dla każdej klatki, więc ruch jest idealnie płynny
 *    niezależnie od szybkości komputera,
 *  - scenariusz: góra strony → płynne przejazdy przez kolejne sekcje z krótkimi przystankami;
 *    w Stronie firmowej dodatkowo otwarcie menu i przejście na podstronę z cennikiem/ofertą,
 *  - ffmpeg składa nagranie w ramce telefonu na tle marki, z podpisem „To przykładowa makieta…”
 *    i wolnym miejscem pod spodem na naklejkę z linkiem (dodawaną ręcznie w Instagramie).
 * Wymaga: Playwright (Chromium) i ffmpeg.
 */
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { createRequire } from 'node:module';

const ROOT = resolve(import.meta.dirname, '..');
const OUT = join(ROOT, 'stories');
const TMP = join(OUT, '.frames');
const FPS = 30;
const VW = 390, VH = 693, DPR = 2; // ekran telefonu (9:16)
// geometria kadru 1080×1920. Górne ~230 px (pasek postępu, profil) i dolne ~250 px (odpowiedź, reakcje)
// zasłania interfejs Instagrama, więc napis i MIEJSCE NA NAKLEJKĘ Z LINKIEM są u góry, nad telefonem:
// ramka na naklejkę: y ≈ 490–610 px (środek kadru w poziomie).
const SCREEN = { x: 248, y: 650, w: 585, h: 1040, r: 40 };
const SLOT = { y: 490, h: 120, w: 640 };
const PORT = 4391;

const require = createRequire(import.meta.url);
// Playwright: z projektu (npm i -D playwright) albo zainstalowany globalnie
const { chromium } = require('playwright');
const font = (w) => 'file://' + require.resolve(`@fontsource/jetbrains-mono/files/jetbrains-mono-latin-ext-${w}-normal.woff2`);
const fontL = (w) => 'file://' + require.resolve(`@fontsource/jetbrains-mono/files/jetbrains-mono-latin-${w}-normal.woff2`);

// dane dem z konfiguracji strony (bez kompilacji TS: wyciągamy tylko potrzebne pola)
const { demos, packages } = await import(join(ROOT, 'scripts', '.stories-config.mjs')).catch(async () => {
  const esbuild = await import('esbuild').catch(() => null);
  if (!esbuild) throw new Error('Brak esbuild — uruchom: npm i -D esbuild');
  await esbuild.build({ entryPoints: [join(ROOT, 'src/config.ts')], bundle: true, format: 'esm', platform: 'node', outfile: join(ROOT, 'scripts', '.stories-config.mjs'), logLevel: 'error', define: { 'import.meta.env.PUBLIC_TURNSTILE_SITE_KEY': '""' } });
  return import(join(ROOT, 'scripts', '.stories-config.mjs'));
});

const filters = process.argv.slice(2);
const jobs = demos.flatMap((d) => ['wizytowka', 'firmowa'].map((v) => ({ d, v, id: `${d.slug}-${v}` })))
  .filter((j) => !filters.length || filters.some((f) => j.id.includes(f)));

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

// ===== Nakładki (tło z podpisem i ramka telefonu) =====
function overlayHtml(kind, job) {
  const pkg = packages.find((p) => p.id === (job.v === 'wizytowka' ? 'wizytowka' : 'strona-firmowa'));
  const fonts = `
    @font-face { font-family: JBM; font-weight: 500; src: url(${fontL(500)}); unicode-range: U+0000-00FF; }
    @font-face { font-family: JBM; font-weight: 500; src: url(${font(500)}); unicode-range: U+0100-024F, U+2000-206F; }
    @font-face { font-family: JBM; font-weight: 800; src: url(${fontL(800)}); unicode-range: U+0000-00FF; }
    @font-face { font-family: JBM; font-weight: 800; src: url(${font(800)}); unicode-range: U+0100-024F, U+2000-206F; }`;
  const S = SCREEN;
  if (kind === 'bezel') {
    return `<html><head><style>${fonts} html,body{margin:0;background:transparent}
      .s{position:absolute;left:${S.x}px;top:${S.y}px;width:${S.w}px;height:${S.h}px;border-radius:${S.r}px;
         box-shadow:0 0 0 14px #1a1a1d,0 0 0 16px #2c2c31,0 0 0 60px rgba(0,0,0,0)}
      .notch{position:absolute;left:${S.x + S.w / 2 - 60}px;top:${S.y + 14}px;width:120px;height:34px;border-radius:20px;background:#0b0b0c}
    </style></head><body><div class="s"></div><div class="notch"></div></body></html>`;
  }
  return `<html><head><style>${fonts}
    html,body{margin:0;width:1080px;height:1920px;background:#0b0b0c;color:#f5f5f2;font-family:JBM,monospace;overflow:hidden}
    .grid{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px);background-size:72px 72px;
      mask-image:radial-gradient(ellipse at 50% 45%,#000 30%,transparent 75%)}
    .glow{position:absolute;left:50%;top:${S.y + S.h / 2}px;width:1100px;height:1300px;transform:translate(-50%,-50%);background:radial-gradient(closest-side,rgba(34,224,122,.20),transparent)}
    .shadow{position:absolute;left:${S.x}px;top:${S.y}px;width:${S.w}px;height:${S.h}px;border-radius:${S.r + 14}px;box-shadow:0 40px 120px -20px rgba(0,0,0,.9),0 0 0 16px #1a1a1d}
    .top{position:absolute;top:238px;left:0;right:0;display:flex;justify-content:center;align-items:center;gap:22px;font-size:30px}
    .brand b{font-weight:800}.brand .g{color:#22e07a}
    .chip{padding:10px 20px;border-radius:999px;border:2px solid rgba(34,224,122,.55);background:rgba(34,224,122,.12);color:#22e07a;font-weight:800;font-size:25px;letter-spacing:.02em}
    .cap{position:absolute;top:312px;left:50px;right:50px;text-align:center}
    .cap .a{font-size:46px;font-weight:800;letter-spacing:-.01em}
    .cap .b{margin-top:8px;font-size:32px;color:#c9c9c2}
    .cap .c{margin-top:14px;font-size:36px;font-weight:800;color:#22e07a}
    /* miejsce na naklejkę z linkiem (dodawaną w Instagramie) — wyraźna, świecąca ramka */
    .slot{position:absolute;left:${(1080 - SLOT.w) / 2}px;top:${SLOT.y}px;width:${SLOT.w}px;height:${SLOT.h}px;border-radius:999px;
      border:4px solid #22e07a;background:rgba(34,224,122,.10);box-shadow:0 0 0 10px rgba(34,224,122,.12),0 0 60px rgba(34,224,122,.45)}
  </style></head><body>
    <div class="grid"></div><div class="glow"></div><div class="shadow"></div>
    <div class="top"><span class="brand"><b><span class="g">&lt;/</span>G<span class="g">&gt;</span></b> gerdzio<span class="g">koduje</span></span>
      <span class="chip">${pkg.name.toUpperCase()} · ${job.d.industry}</span></div>
    <div class="cap">
      <div class="a">To przykładowa makieta.</div>
      <div class="b">Chcesz taką stronę dla swojej firmy?</div>
      <div class="c">Kliknij link poniżej ↓</div>
    </div>
    <div class="slot"></div>
  </body></html>`;
}

// ===== Nagrywanie klatka po klatce =====
async function openDemo(ctx, url) {
  const page = await ctx.newPage();
  await page.addInitScript(() => {
    const css = `html{scroll-behavior:auto!important} .demo-bar{display:none!important} ::-webkit-scrollbar{display:none}
      .gk-tap{position:fixed;width:56px;height:56px;margin:-28px 0 0 -28px;border-radius:50%;background:rgba(255,255,255,.55);
        box-shadow:0 0 0 3px rgba(255,255,255,.35);pointer-events:none;z-index:99999;animation:gk-tap .55s ease-out both}
      @keyframes gk-tap{0%{transform:scale(.4);opacity:0}25%{opacity:1}100%{transform:scale(1.25);opacity:0}}`;
    document.addEventListener('DOMContentLoaded', () => {
      const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
      document.querySelectorAll('img[loading="lazy"]').forEach((i) => (i.loading = 'eager'));
    });
    // sterowanie czasem animacji CSS: każda „żyje” od momentu, w którym ją zauważyliśmy
    const seen = new WeakMap();
    window.__gkTime = (T) => {
      for (const a of document.getAnimations()) {
        if (a.timeline !== document.timeline) continue; // animacje sterowane przewijaniem zostawiamy
        if (!seen.has(a)) seen.set(a, T);
        a.pause();
        a.currentTime = T - seen.get(a);
      }
    };
  });
  await page.goto(url, { waitUntil: 'load' });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; }))));
  });
  return page;
}

async function stops(page) {
  return page.evaluate((vh) => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const els = [...document.querySelectorAll('main > section, body > footer')];
    const ys = [];
    for (const el of els) {
      const top = el.getBoundingClientRect().top + scrollY;
      const h = el.offsetHeight;
      ys.push(top - 8);
      if (h > vh * 1.5) ys.push(top + h - vh * 0.9); // długa sekcja: drugi przystanek przy jej końcu
    }
    return [...new Set(ys.map((y) => Math.round(Math.min(Math.max(0, y), max))))].sort((a, b) => a - b)
      .filter((y, i, a) => i === 0 || y - a[i - 1] > vh * 0.35);
  }, VH);
}

/** Scenariusz przewijania: przystanki ograniczone do budżetu czasu. */
function plan(ys, budget, firstHold = 1.6) {
  let pts = ys.filter((y) => y > 0);
  const cost = (p) => p.reduce((s, y, i) => s + clamp(0.75 + Math.abs(y - (i ? p[i - 1] : 0)) / 1500, 0.9, 1.6) + 0.85, firstHold);
  while (pts.length > 2 && cost(pts) > budget) {
    // usuwamy przystanek najbliższy sąsiadom (najmniej nowego widoku)
    let best = 1, gap = Infinity;
    for (let i = 0; i < pts.length - 1; i++) {
      const g = (pts[i + 1] - (i ? pts[i - 1] : 0));
      if (g < gap) { gap = g; best = i; }
    }
    pts.splice(best, 1);
  }
  const seg = [{ hold: firstHold, y: 0 }];
  let y = 0;
  for (const p of pts) {
    seg.push({ from: y, to: p, dur: clamp(0.75 + Math.abs(p - y) / 1500, 0.9, 1.6) });
    seg.push({ hold: 0.85, y: p });
    y = p;
  }
  return seg;
}

async function record(page, segments, dir, actions = {}) {
  mkdirSync(dir, { recursive: true });
  let frame = 0, T = 0;
  const shot = async () => {
    await page.evaluate((T) => window.__gkTime(T), T);
    await page.screenshot({ path: join(dir, String(frame).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 93 });
    frame++;
    T += 1000 / FPS;
    await page.clock.runFor(Math.round(1000 / FPS));
  };
  for (const [i, s] of segments.entries()) {
    if (actions[i]) await actions[i]();
    const n = Math.round((s.hold ?? s.dur) * FPS);
    for (let k = 0; k < n; k++) {
      const y = s.hold !== undefined ? s.y : s.from + (s.to - s.from) * ease((k + 1) / n);
      if (s.hold === undefined || k === 0) await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), Math.round(y));
      await shot();
    }
  }
  return frame / FPS;
}

async function tap(page, selector) {
  await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return;
    const r = el.getBoundingClientRect();
    const d = document.createElement('div');
    d.className = 'gk-tap';
    d.style.left = r.left + r.width / 2 + 'px';
    d.style.top = r.top + r.height / 2 + 'px';
    document.body.appendChild(d);
  }, selector);
}

// ===== Główna pętla =====
// Astro trzyma jeden serwer podglądu naraz — zatrzymujemy ewentualny stary i startujemy na naszym porcie
try { execFileSync('npx', ['astro', 'preview', 'stop'], { cwd: ROOT, stdio: 'ignore' }); } catch { /* nie działał */ }
const server = spawn('npx', ['astro', 'preview', '--port', String(PORT)], { cwd: ROOT, stdio: 'ignore' });
const base = `http://localhost:${PORT}`;
for (let i = 0; i < 60; i++) { // czekamy, aż serwer podglądu odpowie
  try { if ((await fetch(base + '/')).ok) break; } catch { /* jeszcze nie */ }
  await new Promise((r) => setTimeout(r, 500));
}
const browser = await chromium.launch({ args: ['--hide-scrollbars'] });
mkdirSync(OUT, { recursive: true });

try {
  for (const job of jobs) {
    const t0 = Date.now();
    const dir = join(TMP, job.id);
    rmSync(dir, { recursive: true, force: true });
    const ctx = await browser.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: DPR, isMobile: true, hasTouch: true });
    await ctx.clock.install({ time: new Date('2026-12-03T11:00:00') }); // środa przed południem — „otwarte”
    const segs = [];

    if (job.v === 'wizytowka') {
      const page = await openDemo(ctx, `${base}/demo/${job.d.slug}/wizytowka/`);
      const s = plan(await stops(page), 19);
      s.push({ hold: 0.6, y: s.at(-1).y ?? s.at(-1).to });
      s.push({ from: s.at(-1).y, to: 0, dur: 1.3 }, { hold: 1.2, y: 0 }); // powrót na górę na koniec (ładna pętla)
      segs.push({ dir: join(dir, 'a'), len: await record(page, s, join(dir, 'a')) });
    } else {
      // A: strona główna dema
      const page = await openDemo(ctx, `${base}/demo/${job.d.slug}/firmowa/`);
      const s = plan(await stops(page), 13.5);
      s.push({ from: s.at(-1).y ?? s.at(-1).to, to: 0, dur: 1.2 }, { hold: 0.5, y: 0 }, { hold: 1.5, y: 0 }, { hold: 0.5, y: 0 });
      const iTap = s.length - 3, iLink = s.length - 1;
      const sub = job.d.pages[1];
      segs.push({
        dir: join(dir, 'a'),
        len: await record(page, s, join(dir, 'a'), {
          [iTap]: async () => { await tap(page, '.dh__toggle'); await page.evaluate(() => document.querySelector('.dh__toggle')?.click()); },
          [iLink]: async () => { await tap(page, `.dh__panel a[href$="/${sub.path}/"]`); },
        }),
      });
      await page.close();
      // B: podstrona z ofertą / cennikiem
      const page2 = await openDemo(ctx, `${base}/demo/${job.d.slug}/firmowa/${sub.path}/`);
      const s2 = plan(await stops(page2), 7.5, 1.1);
      s2.push({ hold: 0.8, y: s2.at(-1).y ?? s2.at(-1).to });
      segs.push({ dir: join(dir, 'b'), len: await record(page2, s2, join(dir, 'b')) });
    }
    await ctx.close();

    // nakładki
    const op = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    for (const kind of ['bg', 'bezel']) {
      await op.setContent(overlayHtml(kind, job), { waitUntil: 'load' });
      await op.evaluate(() => document.fonts.ready);
      await op.screenshot({ path: join(dir, kind + '.png'), omitBackground: kind === 'bezel' });
    }
    await op.close();

    // składanie (ffmpeg): ekran → przejście (fade) między częściami → tło + ramka
    const S = SCREEN, XF = 0.4;
    const inputs = segs.flatMap((s) => ['-framerate', String(FPS), '-i', join(s.dir, '%05d.jpg')]);
    let fc = segs.map((_, i) => `[${i}:v]scale=${S.w}:${S.h}:flags=lanczos,setsar=1,fps=${FPS}[s${i}]`).join(';');
    let last = 's0';
    if (segs.length === 2) { fc += `;[s0][s1]xfade=transition=fade:duration=${XF}:offset=${(segs[0].len - XF).toFixed(3)}[scr]`; last = 'scr'; }
    const n = segs.length;
    fc += `;[${n}:v][${last}]overlay=${S.x}:${S.y}:shortest=1[t];[t][${n + 1}:v]overlay=0:0:shortest=1,format=yuv420p[out]`;
    const out = join(OUT, `${job.id}.mp4`);
    execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-loop', '1', '-i', join(dir, 'bg.png'), '-loop', '1', '-i', join(dir, 'bezel.png'),
      '-filter_complex', fc, '-map', '[out]', '-r', String(FPS), '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '18',
      '-movflags', '+faststart', out]);
    const len = segs.reduce((a, s) => a + s.len, 0) - (segs.length - 1) * XF;
    console.log(`✓ ${job.id}.mp4  ${len.toFixed(1)} s  (${((Date.now() - t0) / 1000).toFixed(0)} s pracy)`);
  }
} finally {
  await browser.close();
  server.kill();
  try { execFileSync('npx', ['astro', 'preview', 'stop'], { cwd: ROOT, stdio: 'ignore' }); } catch { /* już stoi */ }
  if (!process.env.KEEP_FRAMES) rmSync(TMP, { recursive: true, force: true });
  if (existsSync(join(ROOT, 'scripts', '.stories-config.mjs'))) rmSync(join(ROOT, 'scripts', '.stories-config.mjs'));
}
