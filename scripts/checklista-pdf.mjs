/**
 * PDF z checklisty dla listy oczekujących (Nauka): /nauka/checklista → public/nauka/checklista-budowania-z-ai.pdf
 *
 * Użycie:  npm run build && npm run checklista
 *          CHECKLISTA_BASE=http://localhost:4321 npm run checklista   (gotowy serwer podglądu)
 * Treść checklisty: src/data/checklista.ts. Po zmianie treści wygeneruj PDF od nowa i zrób build jeszcze raz.
 */
import { spawn } from 'node:child_process';
import { mkdirSync, statSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
import { chromium } from 'playwright';

const ROOT = resolve(import.meta.dirname, '..');
const OUT = join(ROOT, 'public/nauka/checklista-budowania-z-ai.pdf');
const PORT = 4329;
let base = process.env.CHECKLISTA_BASE;
let server;

if (!base) {
  base = `http://localhost:${PORT}`;
  server = spawn('npx', ['astro', 'preview', '--port', String(PORT)], { cwd: ROOT, stdio: 'ignore' });
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(base + '/nauka/checklista/')).ok) break; } catch { /* serwer jeszcze wstaje */ }
    await new Promise((r) => setTimeout(r, 250));
  }
}

try {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(base + '/nauka/checklista/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.emulateMedia({ media: 'print' });
  mkdirSync(dirname(OUT), { recursive: true });
  await page.pdf({ path: OUT, format: 'A4', printBackground: true, preferCSSPageSize: true });
  await browser.close();
  console.log(`PDF: ${OUT} (${Math.round(statSync(OUT).size / 1024)} KB)`);
} finally {
  server?.kill();
}
