/**
 * Zamknięte podglądy dla firm: /podglad/<firma>/...
 *
 * - Wejście tylko z kluczem: link /podglad/<firma>/?k=<klucz> albo wpisanie klucza w formularzu.
 *   Po poprawnym kluczu ustawiamy ciasteczko i przekierowujemy na adres bez klucza.
 * - Każda osoba ma własny klucz (pole `who`), więc wiadomo, kto otworzył podgląd,
 *   a jeden klucz można wyłączyć (usunąć wpis albo zmienić `expires`) bez ruszania pozostałych.
 * - Klucz ma datę ważności (`expires`, włącznie). Po niej podgląd pokazuje stronę „wygasł”.
 * - Otwarcie podglądu (raz na sesję przeglądarki) wysyła powiadomienie do Apps Script (typ preview-open):
 *   wpis w arkuszu „Podglądy” + mail do właściciela. `notify: false` wyłącza to dla własnego klucza.
 * - Po 5 błędnych kodach z jednego adresu IP wejście jest blokowane na 15 minut.
 * - W repozytorium trzymamy tylko skrót SHA-256 klucza, nie sam klucz.
 * - Każda odpowiedź ma X-Robots-Tag: noindex i Cache-Control: no-store - podgląd nie trafia do Google ani do cache.
 *
 * Nowy klucz: printf %s 'klucz' | sha256sum  →  dopisz { hash, who, expires } do KEYS.
 */
import type { Env } from '../_lib/types';
import { callAppsScript } from '../_lib/forward';

type Key = { hash: string; who: string; expires: string; notify?: boolean };

const KEYS: Record<string, Key[]> = {
  'mamba-meble': [
    { hash: '4be368efe57bc14a13130a5e66f2e3b3b7d203c18b1e063118c78d343a311c1c', who: 'Mamba Meble - właściciel', expires: '2026-12-24' },
    { hash: 'a5f3ddc2d1ee279379c25cb17f183532b00c6d7e946f012b9c9ce58ea8812c63', who: 'Gerdzio - test', expires: '2027-06-30', notify: false },
  ],
};

const MAX_FAILS = 5;
const LOCK_MINUTES = 15;
const CONTACT = '<a href="https://gerdziokoduje.pl/">gerdziokoduje.pl</a>';

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function readCookie(header: string | null, name: string): string {
  if (!header) return '';
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) {
      try { return decodeURIComponent(v.join('=')); } catch { return ''; }
    }
  }
  return '';
}

async function findKey(slug: string, raw: string): Promise<Key | null> {
  const hash = await sha256(raw.trim().toLowerCase());
  for (const key of KEYS[slug] ?? []) if (safeEqual(hash, key.hash)) return key;
  return null;
}

/** Koniec ważności: koniec dnia `expires` czasu polskiego (przyjmujemy UTC+1, z zapasem). */
function expiresAt(key: Key): number {
  return Date.parse(`${key.expires}T23:59:59+01:00`);
}

const PRIVATE_HEADERS: Record<string, string> = {
  'X-Robots-Tag': 'noindex, nofollow, noarchive, nosnippet, noimageindex',
  'Cache-Control': 'private, no-store',
  'Referrer-Policy': 'no-referrer',
};

function withPrivateHeaders(res: Response): Response {
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries(PRIVATE_HEADERS)) out.headers.set(k, v);
  return out;
}

function page(status: number, title: string, body: string): Response {
  const html = `<!doctype html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${title}</title>
<style>
  *{box-sizing:border-box;margin:0}
  body{min-height:100svh;display:grid;place-items:center;padding:1rem;background:#09090b;color:#f4f4ef;font:16px/1.5 system-ui,-apple-system,sans-serif}
  main{width:min(100%,24rem);display:grid;gap:1rem}
  h1{font-size:1.5rem;line-height:1.2}
  p{color:#a1a19a}
  a{color:#f4f4ef}
  form{display:grid;gap:.75rem;margin-top:.5rem}
  label{font-size:.8rem;letter-spacing:.08em;text-transform:uppercase;color:#a1a19a}
  input{width:100%;min-height:3rem;padding:.6rem .8rem;border:1px solid rgba(255,255,255,.16);border-radius:6px;background:#111113;color:#f4f4ef;font:inherit}
  button{min-height:3rem;border:0;border-radius:6px;background:#22e07a;color:#09090b;font:inherit;font-weight:700;cursor:pointer}
  .err{color:#ff8a7a}
</style>
</head>
<body>
<main>
${body}
</main>
</body>
</html>`;
  return new Response(html, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', ...PRIVATE_HEADERS } });
}

function lockedPage(slug: string, wrong: boolean): Response {
  return page(
    401,
    'Podgląd zabezpieczony',
    `  <h1>Ten podgląd jest prywatny</h1>
  <p>Otwórz go z linku, który dostałeś, albo wpisz kod dostępu.</p>
  ${wrong ? '<p class="err" role="alert">Ten kod nie pasuje. Sprawdź go i spróbuj jeszcze raz.</p>' : ''}
  <form method="get" action="/podglad/${slug}/">
    <label for="k">Kod dostępu</label>
    <input id="k" name="k" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" required>
    <button type="submit">Otwórz podgląd</button>
  </form>`,
  );
}

function expiredPage(): Response {
  return page(
    410,
    'Podgląd wygasł',
    `  <h1>Ten podgląd wygasł</h1>
  <p>Link był ważny przez ograniczony czas. Jeśli chcesz zobaczyć stronę jeszcze raz, odezwij się przez ${CONTACT} - wyślę nowy link.</p>`,
  );
}

function blockedPage(): Response {
  const res = page(
    429,
    'Za dużo prób',
    `  <h1>Za dużo błędnych kodów</h1>
  <p>Wejście jest zablokowane na ${LOCK_MINUTES} minut. Potem spróbuj jeszcze raz albo odezwij się przez ${CONTACT}.</p>`,
  );
  res.headers.set('Retry-After', String(LOCK_MINUTES * 60));
  return res;
}

// ===== Limit błędnych prób (Cache API, osobno dla każdego IP i podglądu) =====

function failKey(slug: string, ip: string): Request {
  return new Request(`https://podglad-limit.internal/${slug}/${encodeURIComponent(ip)}`);
}

async function failCount(slug: string, ip: string): Promise<number> {
  try {
    const hit = await caches.default.match(failKey(slug, ip));
    return hit ? Number(await hit.text()) || 0 : 0;
  } catch {
    return 0;
  }
}

async function addFail(slug: string, ip: string): Promise<number> {
  const n = (await failCount(slug, ip)) + 1;
  try {
    await caches.default.put(
      failKey(slug, ip),
      new Response(String(n), { headers: { 'Cache-Control': `max-age=${LOCK_MINUTES * 60}` } }),
    );
  } catch { /* brak cache = brak limitu, podgląd i tak wymaga klucza */ }
  return n;
}

async function clearFails(slug: string, ip: string): Promise<void> {
  try { await caches.default.delete(failKey(slug, ip)); } catch { /* nic */ }
}

// ===== Powiadomienia =====

function device(ua: string): string {
  const os = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android'
    : /Windows/.test(ua) ? 'Windows' : /Mac OS X/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : 'inne';
  const br = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /SamsungBrowser/.test(ua) ? 'Samsung'
    : /CriOS|Chrome\//.test(ua) ? 'Chrome' : /FxiOS|Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'inna';
  return `${os}, ${br}`;
}

function notify(
  ctx: EventContext<Env, string, unknown>,
  slug: string,
  event: 'open' | 'expired' | 'locked',
  who: string,
  path: string,
): void {
  const req = ctx.request;
  const cf = (req as Request & { cf?: { country?: string; city?: string } }).cf ?? {};
  ctx.waitUntil(
    callAppsScript(ctx.env, 'preview-open', {
      slug,
      event,
      who,
      path,
      device: device(req.headers.get('User-Agent') ?? ''),
      country: cf.country ?? '',
      city: cf.city ?? '',
    }).then(() => undefined),
  );
}

function isPage(req: Request): boolean {
  return req.method === 'GET' && (req.headers.get('Accept') ?? '').includes('text/html');
}

export const onRequest: PagesFunction<Env> = async (ctx) => {
  const url = new URL(ctx.request.url);
  const slug = url.pathname.split('/')[2] ?? '';
  if (!KEYS[slug]) return withPrivateHeaders(new Response('Nie znaleziono', { status: 404 }));

  const cookieName = `gkp_${slug}`;
  const seenName = `gkp_seen_${slug}`;
  const cookiePath = `/podglad/${slug}/`;
  const ip = ctx.request.headers.get('CF-Connecting-IP') ?? 'local';
  const fromQuery = url.searchParams.get('k');

  if (fromQuery !== null) {
    if ((await failCount(slug, ip)) >= MAX_FAILS) return blockedPage();

    const key = await findKey(slug, fromQuery);
    if (!key) {
      const n = await addFail(slug, ip);
      if (n >= MAX_FAILS) {
        notify(ctx, slug, 'locked', `${MAX_FAILS} błędnych kodów`, url.pathname);
        return blockedPage();
      }
      return lockedPage(slug, true);
    }
    await clearFails(slug, ip);

    const left = Math.floor((expiresAt(key) - Date.now()) / 1000);
    if (left <= 0) {
      if (key.notify !== false) notify(ctx, slug, 'expired', key.who, url.pathname);
      return expiredPage();
    }

    url.searchParams.delete('k');
    const res = new Response(null, { status: 302, headers: { Location: url.pathname + url.search + url.hash } });
    const value = encodeURIComponent(fromQuery.trim().toLowerCase());
    res.headers.append('Set-Cookie', `${cookieName}=${value}; Path=${cookiePath}; Max-Age=${left}; HttpOnly; Secure; SameSite=Lax`);
    res.headers.append('Set-Cookie', `${seenName}=1; Path=${cookiePath}; HttpOnly; Secure; SameSite=Lax`);
    for (const [k, v] of Object.entries(PRIVATE_HEADERS)) res.headers.set(k, v);
    if (key.notify !== false) notify(ctx, slug, 'open', key.who, url.pathname);
    return res;
  }

  const cookies = ctx.request.headers.get('Cookie');
  const fromCookie = readCookie(cookies, cookieName);
  const key = fromCookie ? await findKey(slug, fromCookie) : null;
  if (!key) return lockedPage(slug, false);

  if (Date.now() > expiresAt(key)) {
    const res = expiredPage();
    res.headers.append('Set-Cookie', `${cookieName}=; Path=${cookiePath}; Max-Age=0; HttpOnly; Secure; SameSite=Lax`);
    if (key.notify !== false && isPage(ctx.request)) notify(ctx, slug, 'expired', key.who, url.pathname);
    return res;
  }

  const res = withPrivateHeaders(await ctx.next());
  // Nowa sesja przeglądarki (np. powrót następnego dnia) = nowe powiadomienie.
  if (isPage(ctx.request) && !readCookie(cookies, seenName)) {
    res.headers.append('Set-Cookie', `${seenName}=1; Path=${cookiePath}; HttpOnly; Secure; SameSite=Lax`);
    if (key.notify !== false) notify(ctx, slug, 'open', key.who, url.pathname);
  }
  return res;
};
