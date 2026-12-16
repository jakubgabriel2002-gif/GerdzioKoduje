/**
 * Centralna konfiguracja strony Gerdzio Koduje.
 * Wszystko, co zmieniasz na co dzień (ceny, teksty, linki), jest tutaj.
 * Po zmianie: zapisz → commit → push → Cloudflare sam wdroży nową wersję.
 */

import { miejscaStartowe, wolneMiejsca, uslugi } from './data/cennik';

export const site = {
  brand: 'Gerdzio Koduje',
  /** Nazwa domeny do tekstów (np. regulamin). Adres strony dla SEO/canonical: `site` w astro.config.mjs. */
  domain: 'gerdziokoduje.pl',
  owner: 'Jakub',
  tagline: 'buduję aplikacje z AI',
  defaultDescription:
    'Agent AI dla małych firm: przygotowuje szkice odpowiedzi na zapytania klientów, a Ty je zatwierdzasz. Nic nie wychodzi samo. Gerdzio Koduje.',
  /**
   * E-mail kontaktowy. Na stronie składany w JS (utrudnia zbieranie przez boty).
   * Zapisany w dwóch częściach - nie łącz ich w jeden string.
   */
  email: { user: 'jakub.gabriel2002', domain: 'gmail.com' },
};

/** Regulamin usług - data wersji (zmień przy każdej zmianie treści /regulamin). */
export const terms = { updated: '16 grudnia 2026 r.', version: '2026-12-16' };

/**
 * Linki w stopce (poza głównym przepływem strony).
 * NAUKA prowadzi do naffy.io/gerdziokoduje, a adres /nauka przekierowuje tam public/_redirects (zmieniasz w obu miejscach).
 */
export const learnUrl = 'https://www.naffy.io/gerdziokoduje';

/** Portfolio: aplikacje, które zbudowałem (adres /aplikacje przekierowuje tu public/_redirects). */
export const appsUrl = 'https://apps.gerdziokoduje.pl/';

/**
 * Nagrania na stronie głównej. Adres może być:
 *  - linkiem do YouTube (watch, youtu.be, shorts) albo Vimeo - odtwarzacz ładuje się dopiero po kliknięciu,
 *  - bezpośrednim plikiem .mp4 (np. /video/agent.mp4 w folderze public) - zwykły odtwarzacz <video>,
 *    bez autoodtwarzania, wczytuje tylko metadane (przykłady dopiero, gdy są blisko ekranu).
 * Pusty adres = plakat z napisem „Nagranie wkrótce”.
 * `poster` - obrazek plakatu (np. /img/video/film-glowny.webp). Pusty = plakat rysowany w kodzie strony.
 * `ratio` - proporcje: '16 / 9' (poziome) albo '9 / 16' (pionowe, jak rolka).
 */
export type Nagranie = { url: string; poster: string; ratio: '16 / 9' | '9 / 16'; title: string; desc?: string };

/** Główne nagranie pod nagłówkiem (poziome 16:9). */
export const glowneNagranie: Nagranie = {
  url: '/video/film-glowny.mp4',
  poster: '/img/video/film-glowny.webp',
  ratio: '16 / 9',
  title: 'Zobacz w 90 sekund, co agent robi dla firmy',
};

/** Krótkie przykłady w sekcji „Przykłady”: tytuł i opis w jednym zdaniu. */
export const przyklady: Nagranie[] = [
  {
    title: 'Szkic odpowiedzi na zapytanie',
    desc: 'Klient pyta o cenę i termin, agent przygotowuje odpowiedź, a właściciel ją poprawia i wysyła.',
    url: '/video/przyklad-szkice.mp4',
    poster: '/img/video/przyklad-szkice.webp',
    ratio: '9 / 16',
  },
  {
    title: 'Szkice treści',
    desc: 'Agent przygotowuje pomysł na post, opis i plan relacji, a Ty wybierasz, co publikujesz.',
    url: '/video/przyklad-content.mp4',
    poster: '/img/video/przyklad-content.webp',
    ratio: '9 / 16',
  },
  {
    title: 'Szkic wiadomości do firmy',
    desc: 'Agent wyszukuje firmę do współpracy i przygotowuje pierwszą wiadomość, którą wysyłasz sam.',
    url: '/video/przyklad-outreach.mp4',
    poster: '/img/video/przyklad-outreach.webp',
    ratio: '9 / 16',
  },
];

/**
 * Agent AI dla firm (strona główna).
 * Sprzedaję wprowadzenie agenta: przedstawienie, ustawienie na koncie Muse klienta i szkolenie.
 * Zasada: agent przygotowuje szkice, właściciel je zatwierdza. Nic nie wychodzi samo.
 * Ceny i wolne miejsca zmieniasz w src/data/cennik.ts (strona i płatność Stripe biorą je stamtąd).
 */
export const agent = {
  /** Liczba miejsc i wolne miejsca: src/data/cennik.ts (wspólne z płatnością Stripe). */
  miejscaStartowe,
  wolneMiejsca,
  /** Minimalna liczba zapytań tygodniowo, przy której pilotaż ma sens. */
  minZapytan: 15,
  /** Darmowa próbka przed pilotażem: tyle szkiców na typowych zapytaniach firmy. */
  probkaSzkicow: 3,
  /** Zwrot za pilotaż, gdy przydatnych szkiców jest mniej niż `progZwrotu` % (pilotaż na co najmniej `minSzkicow` zapytaniach). */
  progZwrotu: 70,
  minSzkicow: 20,
  pilotDni: '3-5',
  /**
   * Konto Muse po stronie klienta (zakładane dopiero przy wdrożeniu; próbkę i pilotaż robię na moim ustawieniu).
   * Bez kwot (na stronie nie pokazujemy żadnych cen) - koszt planu podaję w diagnozie.
   */
  kontoMuse: 'plan darmowy z limitem albo płatny, według cennika Muse. Który wystarczy, piszę w diagnozie',
};

/** Zakres agenta. Wszystko jako szkice do zatwierdzenia przez właściciela. */
export const agentScope = [
  'Szkice odpowiedzi na zapytania klientów',
  'Szkice odpowiedzi na komentarze',
  'Wyszukiwanie firm do współpracy i szkice pierwszych wiadomości',
  'Szkice postów, relacji i opisów',
  'Follow-upy do rozmów bez odpowiedzi',
];

/** Formularz diagnozy: ile zapytań tygodniowo. Ta sama lista jest w functions/api/diagnoza.ts. */
export const diagnozaVolumes = ['mniej niż 15', '15-30', '31-60', 'ponad 60', 'nie wiem'];

export type AgentPlan = {
  id: string;
  name: string;
  /** Cena dla pierwszych firm w zł. */
  startowa?: number;
  standard: number;
  period?: string;
  /** Krótki dopisek obok ceny (np. „na piśmie”). */
  note?: string;
  lead: string;
  features: string[];
};

/** Usługi płatne - opisy na stronach zamówienia /zamow/<usługa>/ (ceny: src/data/cennik.ts). */
export const agentPlans: AgentPlan[] = [
  {
    id: 'pilotaz',
    name: 'Pilotaż',
    startowa: uslugi.pilotaz.startowa,
    standard: uslugi.pilotaz.standard,
    note: `${agent.pilotDni} dni`,
    lead: `${agent.pilotDni} dni na co najmniej ${agent.minSzkicow} zanonimizowanych zapytaniach. Raport dostajesz mailem.`,
    features: [
      'tylko zanonimizowane zapytania, bez danych osobowych Twoich klientów',
      'bez zakładania konta - pilotaż robię na moim ustawieniu',
      'raport mailem, bez spotkań',
      'przydatność szkiców oceniasz Ty',
      'kwota zaliczana na poczet wdrożenia',
      `zwrot pieniędzy, jeśli przydatnych szkiców jest mniej niż ${agent.progZwrotu}%`,
    ],
  },
  {
    id: 'wdrozenie',
    name: 'Wdrożenie',
    startowa: uslugi.wdrozenie.startowa,
    standard: uslugi.wdrozenie.standard,
    lead: 'Agent na Twoim koncie Muse, nauczony Twojej firmy. Pokazuję, ustawiam i uczę Cię z niego korzystać.',
    features: [
      'konfiguracja na Twoim koncie Muse',
      'baza wiedzy o Twojej firmie',
      'szablony szkiców',
      'wyłączone trenowanie na Twoich rozmowach',
      'szkolenie i pisemna instrukcja',
    ],
  },
  {
    id: 'opieka',
    name: 'Opieka',
    startowa: uslugi.opieka.startowa,
    standard: uslugi.opieka.standard,
    period: '/mies.',
    lead: 'Poprawki bazy wiedzy i szablonów, gdy zmieniają się ceny, usługi albo terminy.',
    features: ['1 godzina pracy w miesiącu', 'zmiany w bazie wiedzy i szablonach', 'pomoc, gdy coś nie działa'],
  },
];

/** Czy obowiązują ceny dla pierwszych firm. */
export const agentPromo = () => agent.wolneMiejsca > 0;

/**
 * FAQ na stronie głównej. Pierwsze pytanie („Ile kosztuje pilotaż?”) jest w src/pages/index.astro.
 * Na publicznych stronach NIE pokazujemy żadnych kwot (wycena indywidualna po diagnozie) - są tylko na prywatnych stronach /zamow/* (noindex).
 */
export const agentFaq = [
  {
    q: 'Czy agent wysyła wiadomości sam?',
    a: 'Nie. Agent przygotowuje szkic, a Ty go czytasz, poprawiasz i sam wysyłasz. Dotyczy to odpowiedzi, komentarzy, treści i wiadomości do firm. Nic nie wychodzi automatycznie.',
  },
  {
    q: 'Czyje jest konto?',
    a: `Twoje. Przy wdrożeniu agent działa na Twoim koncie Muse i ono należy do Ciebie. Koszt konta jest po Twojej stronie: ${agent.kontoMuse}. Do próbki i pilotażu nie zakładasz konta - robię je na moim ustawieniu.`,
  },
  {
    q: 'Co z danymi klientów?',
    a: 'W próbce i pilotażu pracuję tylko na zanonimizowanych zapytaniach: bez imion, nazwisk, telefonów i adresów. We wdrożeniu wyłączam trenowanie na Twoich rozmowach, a dane zostają na Twoim koncie.',
  },
  {
    q: 'Ile zapytań trzeba mieć?',
    a: `Co najmniej ${agent.minZapytan} tygodniowo. Przy mniejszej liczbie agent oszczędza za mało czasu, żeby pilotaż się opłacał - napiszę Ci to wprost w diagnozie.`,
  },
  {
    q: 'Jak wygląda diagnoza?',
    a: `Wypełniasz formularz na tej stronie. Odpowiadam na piśmie, mailem: czy agent ma sens w Twojej firmie i które zapytania może przygotowywać. Jeśli ma sens, robię darmową próbkę ${agent.probkaSzkicow} szkiców na Twoich typowych zapytaniach. Bez rozmowy online i bez telefonu.`,
  },
];

export const formatPrice = (zl: number) => {
  const hasGrosze = Math.round(zl * 100) % 100 !== 0;
  return (
    new Intl.NumberFormat('pl-PL', {
      minimumFractionDigits: hasGrosze ? 2 : 0,
      maximumFractionDigits: 2,
    })
      .format(zl)
      .replace(/\s/g, '\u00a0') + '\u00a0zł'
  );
};

/** Klucz publiczny Turnstile - ustawiany przy buildzie ze zmiennej TURNSTILE_SITE_KEY (patrz astro.config.mjs). Pusty = brak widgetu. */
export const turnstileSiteKey: string = import.meta.env.PUBLIC_TURNSTILE_SITE_KEY ?? '';
