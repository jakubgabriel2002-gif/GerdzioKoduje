/**
 * POST /api/diagnoza - zgłoszenie na bezpłatną diagnozę pisemną (agent AI, strona /agent).
 * Trafia do Apps Script jako zwykły lead z pakietem „Agent AI - diagnoza” (zakładka „Zapytania”),
 * a Apps Script wysyła po nim potwierdzenie o diagnozie.
 */
import type { Env } from '../_lib/types';
import { readFields, text, email, oneOf, consent, isBot, ValidationError } from '../_lib/validate';
import { verifyTurnstile } from '../_lib/turnstile';
import { forwardToAppsScript } from '../_lib/forward';
import { respond } from '../_lib/respond';

/** Te same listy są w src/config.ts (diagnoza*) - zmieniaj w obu miejscach. */
const SOURCES = ['Instagram', 'Facebook', 'WhatsApp', 'E-mail', 'Telefon i SMS', 'Formularz na stronie', 'Booksy lub inny system', 'Kilka miejsc naraz'] as const;
const VOLUMES = ['mniej niż 15', '15-30', '31-60', 'ponad 60', 'nie wiem'] as const;
const REPLY = ['do 1 godziny', 'w ciągu kilku godzin', 'następnego dnia', 'dłużej', 'różnie'] as const;
const RULES = ['tak', 'częściowo', 'nie'] as const;
const APPROVERS = ['ja (właściciel)', 'pracownik', 'jeszcze nie wiem'] as const;
const CHANNELS = ['mailem', 'na czacie na Instagramie'] as const;

const SUCCESS = 'Dzięki! Odpowiedzi dotarły. W ciągu 24 h w dni robocze odeślę krótką analizę i napiszę wprost, czy pilotaż ma sens. Potwierdzenie jest na Twoim mailu.';

/** Wybór z listy - wymagany. */
function pick(f: Record<string, string>, key: string, list: readonly string[], msg: string): string {
  const v = oneOf<string>(f, key, [...list, ''], '');
  if (!v) throw new ValidationError(msg);
  return v;
}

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
    const industry = text(fields, 'industry', 'Branża i miasto', { required: true, max: 120 });
    const volume = pick(fields, 'volume', VOLUMES, 'Wybierz, ile zapytań dostajesz tygodniowo.');
    const source = pick(fields, 'source', SOURCES, 'Wybierz, gdzie przychodzą zapytania.');
    const reply = pick(fields, 'reply', REPLY, 'Wybierz, po jakim czasie zwykle odpowiadasz.');
    const rules = pick(fields, 'rules', RULES, 'Zaznacz, czy masz spisane ceny i zasady.');
    const approver = pick(fields, 'approver', APPROVERS, 'Wybierz, kto będzie zatwierdzał szkice.');
    const questions = text(fields, 'questions', 'Powtarzające się pytania', { required: true, max: 800 });
    const timeSink = text(fields, 'timeSink', 'Co jeszcze zabiera czas', { max: 800 });
    const channel = pick(fields, 'channel', CHANNELS, 'Wybierz, gdzie mam odesłać analizę.');
    const instagram = text(fields, 'instagram', 'Profil na Instagramie', { max: 60 });
    data = {
      name: '',
      company,
      email: email(fields),
      phone: '',
      industry,
      package: 'Agent AI - diagnoza',
      hasSite: 'nie',
      siteUrl: '',
      message: [
        `Zapytania tygodniowo: ${volume}, głównie: ${source}.`,
        `Powtarzające się pytania: ${questions}`,
        `Czas odpowiedzi: ${reply}. Spisane ceny i zasady: ${rules}. Zatwierdza: ${approver}.`,
        timeSink ? `Co jeszcze zabiera czas na Instagramie: ${timeSink}` : '',
        `Odpowiedź: ${channel}${instagram ? ` (${instagram})` : ''}.`,
      ].filter(Boolean).join('\n'),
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
