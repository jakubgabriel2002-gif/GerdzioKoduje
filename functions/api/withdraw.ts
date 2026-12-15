/**
 * POST /api/withdraw - oświadczenie o odstąpieniu od umowy (przycisk „Odstąp od umowy”, dyrektywa UE 2023/2673).
 * Zapis w arkuszu (zakładka „Odstąpienia”) + potwierdzenie na maila klienta (trwały nośnik) + powiadomienie właściciela.
 */
import type { Env } from '../_lib/types';
import { readFields, text, email, consent, isBot, ValidationError } from '../_lib/validate';
import { verifyTurnstile } from '../_lib/turnstile';
import { forwardToAppsScript } from '../_lib/forward';
import { respond } from '../_lib/respond';

const SUCCESS = 'Oświadczenie o odstąpieniu od umowy dotarło. Potwierdzenie wysłałem na podany e-mail.';

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let fields;
  try {
    fields = await readFields(request);
  } catch {
    return respond(request, false, 'Nie udało się odczytać formularza.');
  }

  if (isBot(fields)) return respond(request, true, SUCCESS, 200, '/odstapienie-wyslane/');

  let data: Record<string, string>;
  try {
    data = {
      name: text(fields, 'name', 'Imię i nazwisko', { required: true, max: 120 }),
      email: email(fields),
      ref: text(fields, 'ref', 'Numer zamówienia', { max: 60 }),
      contractDate: text(fields, 'contractDate', 'Data zawarcia umowy', { max: 40 }),
      message: text(fields, 'message', 'Dodatkowe informacje', { max: 2000 }),
    };
    consent(fields);
  } catch (err) {
    if (err instanceof ValidationError) return respond(request, false, err.message);
    throw err;
  }

  const human = await verifyTurnstile(env, fields['cf-turnstile-response'], request.headers.get('CF-Connecting-IP'));
  if (!human) return respond(request, false, 'Weryfikacja antyspamowa nie powiodła się. Odśwież stronę i spróbuj ponownie.', 403);

  const saved = await forwardToAppsScript(env, 'withdrawal', data);
  if (!saved.ok) {
    return respond(request, false, 'Nie udało się zapisać oświadczenia. Spróbuj za chwilę albo napisz maila (adres w stopce) - mail też jest skutecznym oświadczeniem.', 502);
  }
  return respond(request, true, SUCCESS, 200, '/odstapienie-wyslane/');
};
