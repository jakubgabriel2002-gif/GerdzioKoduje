/**
 * POST /api/waitlist - zapis na listę oczekujących (Nauka).
 */
import type { Env } from '../_lib/types';
import { readFields, text, email, manyOf, consent, isBot, ValidationError } from '../_lib/validate';

/** Opcje pola „Co Cię interesuje?” - ta sama lista jest w src/config.ts (learnInterests). */
const INTERESTS = ['Materiały', 'Kurs', 'Mentoring 1:1'] as const;
import { verifyTurnstile } from '../_lib/turnstile';
import { forwardToAppsScript } from '../_lib/forward';
import { respond } from '../_lib/respond';

const SUCCESS = 'Jesteś na liście! Twoja darmowa checklista jest poniżej, a potwierdzenie zapisu wysłałem na maila.';
/** Bez JS: strona podziękowania z linkiem do checklisty. */
const THANKS = '/nauka/dziekuje/';
const ok = (request: Request) => respond(request, true, SUCCESS, 200, THANKS);

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let fields;
  try {
    fields = await readFields(request);
  } catch {
    return respond(request, false, 'Nie udało się odczytać formularza.');
  }

  if (isBot(fields)) return ok(request);

  let data: Record<string, string>;
  try {
    data = {
      email: email(fields),
      interests: manyOf(fields, 'interests', INTERESTS),
      goal: text(fields, 'goal', 'Co chcesz zbudować?', { max: 1000 }),
    };
    consent(fields);
  } catch (err) {
    if (err instanceof ValidationError) return respond(request, false, err.message);
    throw err;
  }

  const human = await verifyTurnstile(env, fields['cf-turnstile-response'], request.headers.get('CF-Connecting-IP'));
  if (!human) return respond(request, false, 'Weryfikacja antyspamowa nie powiodła się. Odśwież stronę i spróbuj ponownie.', 403);

  const saved = await forwardToAppsScript(env, 'waitlist', data);
  if (!saved.ok) {
    return respond(request, false, 'Nie udało się zapisać. Spróbuj za chwilę.', 502);
  }
  return ok(request);
};
