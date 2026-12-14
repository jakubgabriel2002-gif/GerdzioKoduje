export interface Env {
  /** Główny adres strony bez https:// (np. gerdziokoduje.pl). Ustawiony = przekierowanie z www i *.pages.dev. */
  CANONICAL_HOST?: string;
  /** URL wdrożonego Google Apps Script (kończy się na /exec). */
  APPS_SCRIPT_URL?: string;
  /** Wspólny sekret - ten sam co SECRET w apps-script.gs. */
  APPS_SCRIPT_SECRET?: string;
  /** Publiczny klucz Turnstile (Site Key) - podawany przeglądarce przez /api/turnstile-key. */
  TURNSTILE_SITE_KEY?: string;
  /** Stripe: sekret podpisu webhooka (whsec_…). Brak = webhook wyłączony. */
  STRIPE_WEBHOOK_SECRET?: string;
  /** Sekretny klucz Turnstile. Brak = weryfikacja pominięta (tryb dev). */
  TURNSTILE_SECRET?: string;
}

export type Fields = Record<string, string>;
export type Validated<T> = { ok: true; data: T } | { ok: false; message: string };
