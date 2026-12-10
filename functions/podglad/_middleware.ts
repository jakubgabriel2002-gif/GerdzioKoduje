/**
 * Zamknięte podglądy dla firm: /podglad/<firma>/...
 *
 * - Wejście tylko z kluczem: link /podglad/<firma>/?k=<klucz> albo wpisanie klucza w formularzu.
 *   Po poprawnym kluczu ustawiamy ciasteczko (60 dni) i przekierowujemy na adres bez klucza.
 * - W repozytorium trzymamy tylko skrót SHA-256 klucza, nie sam klucz.
 * - Każda odpowiedź ma X-Robots-Tag: noindex i Cache-Control: no-store - podgląd nie trafia do Google ani do cache.
 *
 * Nowy podgląd: dodaj wpis do KEYS (skrót: printf %s 'klucz' | sha256sum).
 */
const KEYS: Record<string, string> = {
  'mamba-meble': '4be368efe57bc14a13130a5e66f2e3b3b7d203c18b1e063118c78d343a311c1c',
};

const COOKIE_DAYS = 60;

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
    if (k === name) return decodeURIComponent(v.join('='));
  }
  return '';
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

function lockedPage(slug: string, wrong: boolean): Response {
  const html = `<!doctype html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Podgląd zabezpieczony</title>
<style>
  *{box-sizing:border-box;margin:0}
  body{min-height:100svh;display:grid;place-items:center;padding:1rem;background:#09090b;color:#f4f4ef;font:16px/1.5 system-ui,-apple-system,sans-serif}
  main{width:min(100%,24rem);display:grid;gap:1rem}
  h1{font-size:1.5rem;line-height:1.2}
  p{color:#a1a19a}
  form{display:grid;gap:.75rem;margin-top:.5rem}
  label{font-size:.8rem;letter-spacing:.08em;text-transform:uppercase;color:#a1a19a}
  input{width:100%;min-height:3rem;padding:.6rem .8rem;border:1px solid rgba(255,255,255,.16);border-radius:6px;background:#111113;color:#f4f4ef;font:inherit}
  button{min-height:3rem;border:0;border-radius:6px;background:#22e07a;color:#09090b;font:inherit;font-weight:700;cursor:pointer}
  .err{color:#ff8a7a}
</style>
</head>
<body>
<main>
  <h1>Ten podgląd jest prywatny</h1>
  <p>Otwórz go z linku, który dostałeś, albo wpisz kod dostępu.</p>
  ${wrong ? '<p class="err" role="alert">Ten kod nie pasuje. Sprawdź go i spróbuj jeszcze raz.</p>' : ''}
  <form method="get" action="/podglad/${slug}/">
    <label for="k">Kod dostępu</label>
    <input id="k" name="k" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" required>
    <button type="submit">Otwórz podgląd</button>
  </form>
</main>
</body>
</html>`;
  return new Response(html, {
    status: 401,
    headers: { 'Content-Type': 'text/html; charset=utf-8', ...PRIVATE_HEADERS },
  });
}

export const onRequest: PagesFunction = async (ctx) => {
  const url = new URL(ctx.request.url);
  const slug = url.pathname.split('/')[2] ?? '';
  const expected = KEYS[slug];
  if (!expected) return withPrivateHeaders(new Response('Nie znaleziono', { status: 404 }));

  const cookieName = `gkp_${slug}`;
  const fromQuery = url.searchParams.get('k');

  if (fromQuery !== null) {
    const ok = safeEqual(await sha256(fromQuery.trim().toLowerCase()), expected);
    if (!ok) return lockedPage(slug, true);
    url.searchParams.delete('k');
    const res = new Response(null, { status: 302, headers: { Location: url.pathname + url.search + url.hash } });
    res.headers.append(
      'Set-Cookie',
      `${cookieName}=${encodeURIComponent(fromQuery.trim().toLowerCase())}; Path=/podglad/${slug}/; Max-Age=${COOKIE_DAYS * 86400}; HttpOnly; Secure; SameSite=Lax`,
    );
    for (const [k, v] of Object.entries(PRIVATE_HEADERS)) res.headers.set(k, v);
    return res;
  }

  const fromCookie = readCookie(ctx.request.headers.get('Cookie'), cookieName);
  if (fromCookie && safeEqual(await sha256(fromCookie), expected)) {
    return withPrivateHeaders(await ctx.next());
  }
  return lockedPage(slug, false);
};
