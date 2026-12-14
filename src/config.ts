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
export const terms = { updated: '14 grudnia 2026 r.', version: '2026-12-14' };

export const social = {
  // zmienić na @gerdziokoduje ok. 14.12.2026
  tiktok: 'https://www.tiktok.com/@firmanaai',
  instagram: 'https://www.instagram.com/gerdziokoduje',
  // podmienić na docelowy adres strony FB
  facebook: 'https://www.facebook.com/share/1HrxKMfJ7r/',
  youtube: 'https://www.youtube.com/@gerdzio_koduje',
};

export const socialList = [
  { name: 'TikTok', href: social.tiktok },
  { name: 'Instagram', href: social.instagram },
  { name: 'Facebook', href: social.facebook },
  { name: 'YouTube', href: social.youtube },
];

/**
 * Nauka z AI jest na osobnej subdomenie. Linki „Nauka” w nagłówku, menu, podpowiedzi i stopce prowadzą tutaj,
 * a adres /nauka przekierowuje public/_redirects. /nauka/checklista i PDF zostają na tej domenie
 * (linki do nich są w mailach z potwierdzeniem zapisu).
 */
export const learnUrl = 'https://edu.gerdziokoduje.pl/';

/** Aplikacje są na osobnej subdomenie (adres /aplikacje przekierowuje public/_redirects). */
export const appsUrl = 'https://apps.gerdziokoduje.pl/';

/** Nawigacja główna - trzy linki widoczne od razu, także na telefonie. */
export const nav = [
  { label: 'Agent AI', href: '/agent' },
  { label: 'Nauka', href: learnUrl },
  { label: 'Aplikacje', href: appsUrl },
];

/**
 * Agent AI dla firm (strona główna i /agent).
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
   * Cena w USD - nie przeliczaj na zł, bo zależy od kursu.
   */
  kontoMuse: 'plan darmowy z limitem albo Power 20 USD miesięcznie',
  /**
   * Nagrany poradnik dla firm (wysyłam go zamiast tłumaczyć każdemu od zera).
   * Wpisz link (np. YouTube bez listy), a na /agent pojawi się przycisk „Obejrzyj poradnik”. Pusty = tylko opis.
   */
  poradnikUrl: '',
};

/** Zakres agenta na Instagramie i w firmie. Wszystko jako szkice do zatwierdzenia przez właściciela. */
export const agentScope = [
  { t: 'Zapytania o cenę i termin', d: 'Szkice odpowiedzi na wiadomości na Instagramie i w innych miejscach, gdzie piszą klienci.' },
  { t: 'Komentarze', d: 'Szkice odpowiedzi na komentarze pod postami.' },
  { t: 'Firmy do współpracy', d: 'Agent wyszukuje firmy i przygotowuje szkice pierwszych wiadomości. Wysyłasz je sam - bez masowych wiadomości.' },
  { t: 'Posty, relacje i opisy', d: 'Szkice treści, relacji i opisów do Twojej poprawki.' },
  { t: 'Follow-upy', d: 'Pilnuje rozmów bez odpowiedzi i przygotowuje szkic przypomnienia.' },
];

/** Pytania diagnozy (pisemnej). Te same pola są w formularzu i w functions/api/diagnoza.ts. */
export const diagnozaSources = ['Instagram', 'Facebook', 'WhatsApp', 'E-mail', 'Telefon i SMS', 'Formularz na stronie', 'Booksy lub inny system', 'Kilka miejsc naraz'];
export const diagnozaVolumes = ['mniej niż 15', '15-30', '31-60', 'ponad 60', 'nie wiem'];
export const diagnozaReplyTimes = ['do 1 godziny', 'w ciągu kilku godzin', 'następnego dnia', 'dłużej', 'różnie'];
export const diagnozaRules = ['tak', 'częściowo', 'nie'];
export const diagnozaApprovers = ['ja (właściciel)', 'pracownik', 'jeszcze nie wiem'];
export const diagnozaChannels = ['mailem', 'na czacie na Instagramie'];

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

export const agentPlans: AgentPlan[] = [
  {
    id: 'diagnoza',
    name: 'Diagnoza',
    standard: 0,
    note: 'na piśmie',
    lead: 'Przez czat albo mail. Odpowiadasz na kilka pytań, a ja odsyłam krótką analizę i mówię wprost, czy pilotaż ma sens.',
    features: ['bez rozmowy online i bez telefonu', 'krótka analiza na piśmie', 'bez zobowiązań'],
  },
  {
    id: 'probka',
    name: 'Próbka',
    standard: 0,
    note: `${agent.probkaSzkicow} szkice`,
    lead: `${agent.probkaSzkicow} szkice odpowiedzi na typowe zapytania Twojej firmy. Widzisz, jak pisze agent, zanim cokolwiek zapłacisz.`,
    features: ['zapytania bez danych osobowych', 'szkice do Twojej oceny', 'bez zobowiązań'],
  },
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

export const agentFaq = [
  {
    q: 'Czy agent sam odpowiada klientom?',
    a: 'Nie. Agent przygotowuje szkic, a Ty go czytasz, poprawiasz i sam wysyłasz. Nic nie wychodzi bez Twojej zgody.',
  },
  {
    q: 'Jak wygląda diagnoza?',
    a: 'Na piśmie, przez czat albo mail - bez rozmowy i bez telefonu. Odpowiadasz na kilka pytań o zapytania i czas odpowiedzi, a ja odsyłam krótką analizę i piszę wprost, czy pilotaż ma sens.',
  },
  {
    q: 'Czy agent sam pisze do innych firm?',
    a: 'Nie. Agent wyszukuje firmy i przygotowuje szkice wiadomości, ale każdą zatwierdzasz i wysyłasz Ty. Nie wysyłam masowych wiadomości do firm.',
  },
  {
    q: 'Czy muszę mieć konto?',
    a: `Do próbki i pilotażu nie - robię je na moim ustawieniu. Konto Muse zakładamy dopiero przy wdrożeniu i należy ono do Ciebie. Jego koszt jest po Twojej stronie: ${agent.kontoMuse}. Dokładny koszt podaję w diagnozie.`,
  },
  {
    q: 'Co z danymi klientów?',
    a: 'W próbce i pilotażu pracuję tylko na zanonimizowanych zapytaniach: bez imion, nazwisk, telefonów i adresów. We wdrożeniu wyłączam trenowanie na Twoich rozmowach, a dane zostają na Twoim koncie.',
  },
  {
    q: 'Ile trwa pilotaż?',
    a: `${agent.pilotDni} dni. Przesyłasz co najmniej ${agent.minSzkicow} zanonimizowanych zapytań, agent przygotowuje szkice, a Ty oceniasz, które się przydają. Raport wysyłam mailem, bez spotkań.`,
  },
  {
    q: 'Co, jeśli szkice będą słabe?',
    a: `Jeśli przydatnych szkiców jest mniej niż ${agent.progZwrotu}%, zwracam pieniądze za pilotaż w ciągu 14 dni. Przydatność oceniasz Ty.`,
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
