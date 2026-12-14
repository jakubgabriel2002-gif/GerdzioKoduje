/**
 * Centralna konfiguracja strony Gerdzio Koduje.
 * Wszystko, co zmieniasz na co dzień (ceny, teksty, linki), jest tutaj.
 * Po zmianie: zapisz → commit → push → Cloudflare sam wdroży nową wersję.
 */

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
 * a adres /nauka przekierowuje public/_redirects. /nauka/checklista, /nauka/dziekuje i PDF zostają na tej domenie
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
 * Zasada: agent przygotowuje szkice odpowiedzi, właściciel je zatwierdza. Nic nie wychodzi do klienta samo.
 * `startowe` = cena dla pierwszych firm (`agent.miejscaStartowe`), `standard` = cena potem.
 * Gdy zajmiesz miejsca, zmniejsz `wolneMiejsca`; przy 0 pokazuje się tylko cena standardowa.
 */
export const agent = {
  miejscaStartowe: 3,
  wolneMiejsca: 3,
  /** Minimalna liczba zapytań tygodniowo, przy której pilotaż ma sens. */
  minZapytan: 15,
  /** Zwrot za pilotaż, gdy przydatnych szkiców jest mniej niż `progZwrotu` % (przy co najmniej `minSzkicow`). */
  progZwrotu: 70,
  minSzkicow: 20,
  pilotDni: 7,
  diagnozaMin: 20,
  /**
   * Konto Muse po stronie klienta (zakładane dopiero przy wdrożeniu; pilotaż robię na moim ustawieniu).
   * Cena w USD - nie przeliczaj na zł, bo zależy od kursu.
   */
  kontoMuse: 'plan darmowy z limitem albo Power 20 USD miesięcznie',
};

export type AgentPlan = {
  id: string;
  name: string;
  /** Cena dla pierwszych firm w zł. */
  startowa?: number;
  standard: number;
  period?: string;
  lead: string;
  features: string[];
};

export const agentPlans: AgentPlan[] = [
  {
    id: 'diagnoza',
    name: 'Diagnoza',
    standard: 0,
    lead: `${agent.diagnozaMin} minut rozmowy online. Sprawdzam, ile zapytań dostajesz, skąd przychodzą i czy agent ma u Ciebie sens.`,
    features: ['rozmowa online, termin ustalamy mailowo', 'ocena, czy pilotaż ma sens', 'bez zobowiązań'],
  },
  {
    id: 'pilotaz',
    name: 'Pilotaż',
    startowa: 499,
    standard: 799,
    lead: `${agent.pilotDni} dni na zanonimizowanych zapytaniach. Widzisz szkice, zanim cokolwiek wdrożysz.`,
    features: [
      'tylko zanonimizowane zapytania, bez danych osobowych Twoich klientów',
      'bez zakładania konta - pilotaż robię na moim ustawieniu',
      'szkice odpowiedzi do Twojej oceny',
      'kwota zaliczana na poczet wdrożenia',
      `zwrot pieniędzy, jeśli przydatnych szkiców jest mniej niż ${agent.progZwrotu}% (przy co najmniej ${agent.minSzkicow} szkicach)`,
    ],
  },
  {
    id: 'wdrozenie',
    name: 'Wdrożenie',
    startowa: 1999,
    standard: 3499,
    lead: 'Agent na Twoim koncie, nauczony Twojej firmy. Ty zatwierdzasz każdą odpowiedź.',
    features: [
      'konfiguracja na Twoim koncie Muse',
      'baza wiedzy o Twojej firmie',
      'szablony szkiców odpowiedzi',
      'wyłączone trenowanie na Twoich rozmowach',
      'szkolenie i pisemna instrukcja',
      '2 spotkania zdalne',
    ],
  },
  {
    id: 'opieka',
    name: 'Opieka',
    startowa: 399,
    standard: 499,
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
    a: 'Nie. Agent przygotowuje szkic odpowiedzi, a Ty go czytasz, poprawiasz i sam wysyłasz. Nic nie wychodzi do klienta bez Twojej zgody.',
  },
  {
    q: 'Czy muszę mieć konto?',
    a: `Do pilotażu nie. Pilotaż robię na zanonimizowanych zapytaniach Twojej firmy na moim ustawieniu, a Ty oceniasz szkice. Konto Muse zakładamy razem dopiero przy wdrożeniu. Jego koszt jest po Twojej stronie: ${agent.kontoMuse}. Dokładny koszt potwierdzam na diagnozie.`,
  },
  {
    q: 'Co z danymi klientów?',
    a: 'W pilotażu pracuję tylko na zanonimizowanych zapytaniach: bez imion, nazwisk, telefonów i adresów. We wdrożeniu wyłączam trenowanie na Twoich rozmowach, a dane zostają na Twoim koncie.',
  },
  {
    q: 'Ile trwa pilotaż?',
    a: `${agent.pilotDni} dni. Przesyłasz przykładowe zapytania, agent przygotowuje szkice, a Ty oceniasz, które się przydają.`,
  },
  {
    q: 'Co, jeśli szkice będą słabe?',
    a: `Jeśli przydatnych szkiców jest mniej niż ${agent.progZwrotu}% (przy co najmniej ${agent.minSzkicow} szkicach), zwracam pieniądze za pilotaż. Wtedy nie ma sensu iść dalej.`,
  },
];

/** Branże i źródła zapytań w formularzu diagnozy (te same listy w functions/api/diagnoza.ts). */
export const diagnozaSources = ['Telefon i SMS', 'E-mail', 'Formularz na stronie', 'Facebook / Instagram', 'WhatsApp', 'Booksy lub inny system', 'Kilka miejsc naraz'];
export const diagnozaVolumes = ['mniej niż 15', '15-30', '31-60', 'ponad 60', 'nie wiem'];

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
