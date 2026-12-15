/**
 * POST /api/checkout - zamówienie usługi agenta AI ze strony /zamow/<usluga>/.
 * Tworzy płatność Stripe Checkout i przekierowuje klienta do Stripe. Cena pochodzi z src/data/cennik.ts (nie z przeglądarki).
 * Po płatności Stripe wraca na /zamow/dziekuje/, a webhook (/api/stripe-webhook) zapisuje wpłatę i Apps Script
 * wysyła klientowi potwierdzenie zakupu mailem.
 *
 * Pilotaż i wdrożenie: płatność jednorazowa, 100% z góry. Opieka: subskrypcja miesięczna.
 * Kody rabatowe są włączone - tak zaliczasz opłatę za pilotaż na poczet wdrożenia (kod w panelu Stripe).
 */
import type { Env } from '../_lib/types';
import { readFields, text } from '../_lib/validate';
import { uslugi, cenaTeraz, type UslugaPlatna } from '../../src/data/cennik';

const isUsluga = (v: string): v is UslugaPlatna => Object.prototype.hasOwnProperty.call(uslugi, v);

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Odpowiedź: z JS - JSON { ok, redirect | message }, bez JS - przekierowanie 303 albo prosta strona błędu. */
function reply(request: Request, r: { url?: string; message?: string; status?: number }): Response {
  const wantsJson = (request.headers.get('accept') ?? '').includes('application/json');
  if (r.url) return wantsJson ? json({ ok: true, redirect: r.url }) : new Response(null, { status: 303, headers: { location: r.url } });
  const status = r.status ?? 400;
  if (wantsJson) return json({ ok: false, message: r.message }, status);
  return new Response(
    `<!doctype html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Płatność | Gerdzio Koduje</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0b0c;color:#f5f5f2;font:500 1rem/1.6 ui-monospace,Menlo,Consolas,monospace;padding:1rem}main{max-width:40rem}a{color:#22e07a}</style></head>
<body><main><h1>&gt; nie udało się otworzyć płatności_</h1><p>${esc(r.message ?? '')}</p><p><a href="/#diagnoza">wróć na stronę główną</a></p></main></body></html>`,
    { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } },
  );
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let fields: Record<string, string>;
  try {
    fields = await readFields(request);
  } catch {
    return reply(request, { message: 'Nie udało się odczytać formularza.' });
  }
  const usluga = (fields.usluga ?? '').trim();
  if (!isUsluga(usluga)) return reply(request, { message: 'Nieznana usługa. Wróć do cennika i wybierz ją jeszcze raz.' });

  let firma = '';
  try {
    firma = text(fields, 'firma', 'Nazwa firmy', { required: true, max: 120 });
  } catch (err) {
    return reply(request, { message: err instanceof Error ? err.message : 'Uzupełnij nazwę firmy.' });
  }
  if (fields.regulamin !== 'tak') return reply(request, { message: 'Zaakceptuj regulamin, żeby przejść do płatności.' });
  if (fields.start !== 'tak') return reply(request, { message: 'Zaznacz zgodę na rozpoczęcie usługi przed upływem 14 dni.' });

  if (!env.STRIPE_SECRET_KEY) {
    return reply(request, { status: 503, message: 'Płatności online nie są jeszcze włączone. Napisz do mnie (adres w stopce) - wyślę link do płatności mailem.' });
  }

  const u = uslugi[usluga];
  const grosze = Math.round(cenaTeraz(usluga) * 100);
  const origin = new URL(request.url).origin;
  const form = new URLSearchParams();
  form.set('mode', u.miesiecznie ? 'subscription' : 'payment');
  form.set('locale', 'pl');
  form.set('success_url', `${origin}/zamow/dziekuje/?usluga=${usluga}`);
  form.set('cancel_url', `${origin}/zamow/${usluga}/`);
  form.set('line_items[0][quantity]', '1');
  form.set('line_items[0][price_data][currency]', 'pln');
  form.set('line_items[0][price_data][unit_amount]', String(grosze));
  form.set('line_items[0][price_data][product_data][name]', u.nazwa);
  form.set('line_items[0][price_data][product_data][description]', `Dla: ${firma}`.slice(0, 200));
  if (u.miesiecznie) form.set('line_items[0][price_data][recurring][interval]', 'month');
  form.set('allow_promotion_codes', 'true');
  form.set('billing_address_collection', 'auto');
  form.set('metadata[usluga]', usluga);
  form.set('metadata[firma]', firma);
  form.set('metadata[regulamin]', 'zaakceptowany na stronie');
  if (u.miesiecznie) {
    form.set('subscription_data[metadata][usluga]', usluga);
    form.set('subscription_data[metadata][firma]', firma);
  } else {
    form.set('payment_intent_data[metadata][usluga]', usluga);
    form.set('payment_intent_data[metadata][firma]', firma);
    form.set('payment_intent_data[description]', `${u.nazwa} - ${firma}`.slice(0, 300));
  }

  try {
    const res = await fetch(`${env.STRIPE_API_BASE ?? 'https://api.stripe.com'}/v1/checkout/sessions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form,
    });
    const data = (await res.json()) as { url?: string; error?: { message?: string } };
    if (!res.ok || !data.url) throw new Error(data.error?.message ?? `Stripe HTTP ${res.status}`);
    return reply(request, { url: data.url });
  } catch (err) {
    console.error('Stripe checkout:', err);
    return reply(request, { status: 502, message: 'Nie udało się otworzyć płatności. Spróbuj za chwilę albo napisz do mnie (adres w stopce).' });
  }
};
