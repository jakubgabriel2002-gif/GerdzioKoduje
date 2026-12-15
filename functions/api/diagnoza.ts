/**
 * POST /api/diagnoza - zgłoszenie na darmową diagnozę agenta AI (formularz na stronie głównej, #diagnoza).
 * Pola: name, company, email, volume, message (opcjonalnie), consent, honeypot `website`, Turnstile.
 * Trafia do Apps Script (typ `diagnoza`), który zapisuje je w arkuszu i wysyła mail do właściciela
 * z tematem „Diagnoza agenta AI - [firma]” i odpowiedzią ustawioną na e-mail zgłaszającego.
 */
import type { Env } from '../_lib/types';
import { readFields, text, email, oneOf, consent, isBot, ValidationError } from '../_lib/validate';
import { verifyTurnstile } from '../_lib/turnstile';
import { forwardToAppsScript } from '../_lib/forward';
import { respond } from '../_lib/respond';

/** Ta sama lista jest w src/config.ts (diagnozaVolumes) i w Apps Script (VOLUMES) - zmieniaj we wszystkich. */
const VOLUMES = ['mniej niż 15', '15-30', '31-60', 'ponad 60', 'nie wiem'] as const;

const SUCCESS = 'Dziękuję, zgłoszenie doszło. Odpowiem na piśmie, czy agent ma sens w Twojej firmie.';

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let fields;
  try {
    fields = await readFields(request);
  } catch {
    return respond(request, false, 'Nie udało się odczytać formularza.');
  }

  // bot wypełnił ukryte pole - udajemy sukces, nic nie zapisujemy
  if (isBot(fields)) return respond(request, true, SUCCESS);

  let data: Record<string, string>;
  try {
    const name = text(fields, 'name', 'Imię', { required: true, max: 80 });
    const company = text(fields, 'company', 'Nazwa firmy', { required: true, max: 120 });
    const mail = email(fields);
    const volume = oneOf<string>(fields, 'volume', [...VOLUMES, ''], '');
    if (!volume) throw new ValidationError('Wybierz, ile zapytań dostajesz tygodniowo.');
    const message = text(fields, 'message', 'Wiadomość', { max: 1500 });
    consent(fields);
    data = { name, company, email: mail, volume, message, consent: 'tak' };
  } catch (err) {
    if (err instanceof ValidationError) return respond(request, false, err.message);
    throw err;
  }

  const human = await verifyTurnstile(env, fields['cf-turnstile-response'], request.headers.get('CF-Connecting-IP'));
  if (!human) return respond(request, false, 'Weryfikacja antyspamowa nie powiodła się. Odśwież stronę i spróbuj ponownie.', 403);

  const saved = await forwardToAppsScript(env, 'diagnoza', data);
  if (!saved.ok) {
    return respond(request, false, 'Nie udało się wysłać zgłoszenia. Spróbuj za chwilę albo napisz maila (adres w stopce).', 502);
  }
  return respond(request, true, SUCCESS);
};
