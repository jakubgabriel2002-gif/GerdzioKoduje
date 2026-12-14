/**
 * POST /api/diagnoza - zgłoszenie na bezpłatną diagnozę (agent AI, strona /agent).
 * Trafia do Apps Script jako zwykły lead z pakietem „Agent AI - diagnoza” (zakładka „Zapytania”),
 * a Apps Script wysyła po nim potwierdzenie o diagnozie zamiast o podglądzie strony.
 */
import type { Env } from '../_lib/types';
import { readFields, text, email, phone, oneOf, consent, isBot, ValidationError } from '../_lib/validate';
import { verifyTurnstile } from '../_lib/turnstile';
import { forwardToAppsScript } from '../_lib/forward';
import { respond } from '../_lib/respond';

/** Te same listy są w src/config.ts (diagnozaSources, diagnozaVolumes) - zmieniaj w obu miejscach. */
const SOURCES = ['Telefon i SMS', 'E-mail', 'Formularz na stronie', 'Facebook / Instagram', 'WhatsApp', 'Booksy lub inny system', 'Kilka miejsc naraz'] as const;
const VOLUMES = ['mniej niż 15', '15-30', '31-60', 'ponad 60', 'nie wiem'] as const;

const SUCCESS = 'Dzięki! Zgłoszenie dotarło. Odezwę się w ciągu 24 h, żeby umówić diagnozę. Potwierdzenie jest na Twoim mailu.';

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let fields;
  try {
    fields = await readFields(request);
  } catch {
    return respond(request, false, 'Nie udało się odczytać formularza.');
  }

  if (isBot(fields)) return respond(request, true, SUCCESS);

  let data: Record<string, string>;
  try {
    const company = text(fields, 'company', 'Firma', { required: true, max: 120 });
    const industry = text(fields, 'industry', 'Branża', { required: true, max: 80 });
    const city = text(fields, 'city', 'Miasto', { required: true, max: 60 });
    const source = oneOf(fields, 'source', [...SOURCES, ''] as const, '');
    if (!source) throw new ValidationError('Wybierz, skąd przychodzą zapytania.');
    const volume = oneOf(fields, 'volume', [...VOLUMES, ''] as const, '');
    if (!volume) throw new ValidationError('Wybierz, ile zapytań dostajesz tygodniowo.');
    const note = text(fields, 'note', 'Uwagi', { max: 1000 });
    data = {
      name: '',
      company,
      email: email(fields),
      phone: phone(fields),
      industry: `${industry}, ${city}`,
      package: 'Agent AI - diagnoza',
      hasSite: 'nie',
      siteUrl: '',
      message: `Skąd zapytania: ${source}. Tygodniowo: ${volume}.${note ? ` Uwagi: ${note}` : ''}`,
    };
    consent(fields);
  } catch (err) {
    if (err instanceof ValidationError) return respond(request, false, err.message);
    throw err;
  }

  const human = await verifyTurnstile(env, fields['cf-turnstile-response'], request.headers.get('CF-Connecting-IP'));
  if (!human) return respond(request, false, 'Weryfikacja antyspamowa nie powiodła się. Odśwież stronę i spróbuj ponownie.', 403);

  const saved = await forwardToAppsScript(env, 'lead', data);
  if (!saved.ok) {
    return respond(request, false, 'Nie udało się wysłać zgłoszenia. Spróbuj za chwilę albo napisz maila (adres w stopce).', 502);
  }
  return respond(request, true, SUCCESS);
};
