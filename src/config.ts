/**
 * Centralna konfiguracja strony Gerdzio Koduje.
 * Wszystko, co zmieniasz na co dzień (ceny, teksty, linki), jest tutaj.
 * Po zmianie: zapisz → commit → push → Cloudflare sam wdroży nową wersję.
 */

/**
 * Oferta - liczby i hasło w jednym miejscu (hero, oferta, proces, FAQ, formularz, SEO).
 * `wolneMiejsca` zmieniasz ręcznie, gdy zajmiesz miejsce; przy 0 pasek „Ceny startowe…” znika.
 */
export const oferta = {
  oneLiner: 'Robię strony dla lokalnych firm, które same odpowiadają klientom. Ty pracujesz, a żadne zapytanie nie przepada.',
  podgladDni: '1-2',
  terminRealizacjiMaxDni: 7,
  miejscaStartowe: 5,
  wolneMiejsca: 5,
};

export const site = {
  brand: 'Gerdzio Koduje',
  /** Nazwa domeny do tekstów (np. regulamin). Adres strony dla SEO/canonical: `site` w astro.config.mjs. */
  domain: 'gerdziokoduje.pl',
  owner: 'Jakub',
  tagline: 'buduję aplikacje z AI',
  defaultDescription:
    'Strony internetowe dla lokalnych firm z automatyczną obsługą zapytań. Wizytówki, strony firmowe i opieka. Gerdzio Koduje.',
  /**
   * E-mail kontaktowy. Na stronie składany w JS (utrudnia zbieranie przez boty).
   * Zapisany w dwóch częściach - nie łącz ich w jeden string.
   */
  email: { user: 'jakub.gabriel2002', domain: 'gmail.com' },
};

/** Regulamin usług - data wersji (zmień przy każdej zmianie treści /regulamin). */
export const terms = { updated: '26 listopada 2026 r.', version: '2026-11-26' };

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

export const nav = [
  { label: 'Dla firm', href: '/dla-firm' },
  { label: 'Portfolio', href: '/dla-firm#portfolio' },
  { label: 'Nauka', href: '/nauka' },
  { label: 'Kontakt', href: '/dla-firm#kontakt' },
];

/** Pakiety. Cena to liczba w zł (pełne złote, np. 799) - na stronie wyświetlana jako „od …”. */
export type Pkg = {
  id: string;
  name: string;
  /** Cena „od” w zł. Brak ceny = pakiet wyceniany indywidualnie. */
  price?: number;
  period?: string;
  /** Tekst zamiast ceny (np. przy indywidualnej wycenie). */
  priceLabel?: string;
  /** Tekst przycisku (domyślnie „Zapytaj o ten pakiet”). */
  cta?: string;
  featured?: boolean;
  badge?: string;
  summary: string;
  features: string[];
  /** Czy pakiet pojawia się w polu „pakiet” formularza. */
  inForm: boolean;
  /** Nazwa w formularzu i w arkuszu, jeśli ma być inna niż na karcie (np. „Opieka nad stroną”). */
  formName?: string;
  /** Nagłówek w sekcji oferty (jeśli inny niż nazwa). */
  headline?: string;
  /** Efekty dla klienta (lista w sekcji oferty). */
  effects?: string[];
};

export const packages: Pkg[] = [
  {
    id: 'wizytowka',
    name: 'Wizytówka',
    price: 799,
    headline: 'Wystarczy Ci prosta strona?',
    summary: 'Jedna strona z najważniejszymi informacjami: o firmie, usługi, kontakt, mapa dojazdu. Wersja mobilna.',
    features: ['1 strona', 'o firmie', 'usługi', 'kontakt', 'mapa dojazdu', 'wersja mobilna'],
    inForm: true,
  },
  {
    id: 'strona-firmowa',
    name: 'Strona firmowa',
    price: 1499,
    featured: true,
    badge: 'Polecana',
    headline: 'Strona firmowa, która sama odpowiada klientom',
    summary: 'Pełna strona, która sama odpowiada na zapytania i zbiera je w jednym miejscu.',
    effects: [
      'Klient zostawia zapytanie o każdej porze i od razu dostaje odpowiedź',
      'Wszystkie zgłoszenia w jednym miejscu - nic nie przepada',
      '3-5 podstron: usługi, cennik, o firmie, kontakt',
      'Działa idealnie na telefonie',
      `Gotowa maksymalnie w ${oferta.terminRealizacjiMaxDni} dni od akceptacji - zwykle dużo szybciej`,
    ],
    features: [
      '3-5 podstron',
      'formularz z automatyczną odpowiedzią',
      'zapis zapytań do arkusza',
      'wersja mobilna',
    ],
    inForm: true,
  },
  {
    id: 'indywidualna',
    name: 'Indywidualna wycena',
    priceLabel: 'do ustalenia',
    summary: 'Masz pomysł, którego nie ma w pakietach? Opisz go - przygotuję wycenę dopasowaną do Ciebie.',
    features: ['sklep internetowy', 'rezerwacje i zapisy online', 'aplikacja PWA dla firmy', 'integracje (kalendarz, płatności, CRM)', 'wszystko, co wymyślisz'],
    cta: 'Napisz, czego potrzebujesz',
    inForm: true,
  },
  {
    id: 'opieka',
    name: 'Opieka',
    price: 100,
    period: '/mies.',
    summary: 'Opieka po publikacji. Nie musisz się niczym zajmować: zmiana godzin, cennika czy zdjęć w 24 h.',
    features: ['zmiany treści', 'aktualizacje', 'pilnowanie, że strona działa'],
    inForm: true,
    formName: 'Opieka nad stroną',
  },
];

/** Najniższa cena „od” spośród stron (bez abonamentu Opieka) - np. do kafelka „Dla firm”. */
export const minPackagePrice = () =>
  Math.min(...packages.filter((p) => p.inForm && p.price !== undefined && !p.period).map((p) => p.price!));

/** Nazwa pakietu tak, jak trafia do formularza i arkusza. */
export const formPackageName = (p: Pkg) => p.formName ?? p.name;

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

/**
 * Indywidualna wycena - dodatkowe pola formularza.
 * UWAGA: te same listy są w functions/_lib/quote.ts (walidacja) - zmieniaj w obu miejscach.
 */
export const quote = {
  package: 'Indywidualna wycena',
  projectTypes: [
    'Sklep internetowy',
    'Rezerwacje / zapisy online',
    'Aplikacja PWA',
    'Integracje (kalendarz, płatności, CRM)',
    'Rozbudowana strona',
    'Coś innego',
  ],
  budgets: ['Nie wiem jeszcze', 'do 2000 zł', '2000-5000 zł', '5000-10 000 zł', 'powyżej 10 000 zł'],
  deadlines: ['Jak najszybciej', 'W ciągu miesiąca', 'W ciągu 2-3 miesięcy', 'Bez pośpiechu'],
};

/** Opcje pola „pakiet” w formularzu firmowym (id → wybór z adresu ?pakiet=…). */
export const packageOptions: { id: string; name: string }[] = [
  ...packages.filter((p) => p.inForm).map((p) => ({ id: p.id, name: formPackageName(p) })),
  { id: 'nie-wiem', name: 'Nie wiem jeszcze' },
];

/** „Jak to działa” - kroki (wartości z `oferta`). */
export const processSteps = [
  { title: 'Napisz 3 rzeczy o firmie', text: 'Czym się zajmujesz, jakie usługi oferujesz i czy masz zdjęcia.' },
  { title: `Darmowy podgląd w ${oferta.podgladDni} dni`, text: 'Widzisz swoją stronę, zanim cokolwiek zapłacisz.' },
  { title: 'Akceptujesz - startujemy', text: 'Zaliczka 50%. Twoje zlecenie traktuję priorytetowo.' },
  { title: `Strona online maksymalnie w ${oferta.terminRealizacjiMaxDni} dni`, text: 'Zwykle dużo szybciej. Reszta 50% po oddaniu. Domena zawsze na Ciebie.' },
];

export const processNote =
  'Płacisz dopiero po akceptacji podglądu: 50% na start, 50% po oddaniu strony. Domenę zawsze rejestruję na Ciebie.';

export const faq = [
  {
    q: 'Czy podgląd jest naprawdę darmowy?',
    a: `Tak. Przygotowuję stronę główną Twojej firmy w ${oferta.podgladDni} dni. Jeśli Ci się nie spodoba, nic nie płacisz i niczego nie podpisujesz.`,
  },
  { q: 'Co muszę przygotować?', a: 'Listę usług, kilka zdjęć i dane kontaktowe. Resztę biorę na siebie.' },
  {
    q: 'Ile to trwa?',
    a: `Podgląd w ${oferta.podgladDni} dni. Gotowa strona maksymalnie w ${oferta.terminRealizacjiMaxDni} dni od akceptacji - zwykle dużo szybciej, bo każde zlecenie traktuję priorytetowo.`,
  },
  { q: 'Czy strona i domena są moje?', a: 'Tak, domena zawsze jest rejestrowana na Ciebie.' },
  { q: 'Jak wygląda płatność?', a: '50% po akceptacji podglądu, 50% po oddaniu strony.' },
  {
    q: 'Co się dzieje po publikacji?',
    a: 'Strona działa, a zapytania z formularza trafiają do Twojego arkusza i na maila. Możesz wziąć Opiekę - wtedy zmiany treści, aktualizacje i pilnowanie działania biorę na siebie.',
  },
];

/**
 * Dema w portfolio - każda firma ma 2 wersje: Wizytówka (1 strona) i Strona firmowa (podstrony).
 * Adresy: /demo/<slug>/wizytowka/ oraz /demo/<slug>/firmowa/<podstrona>/.
 * Miniatury: public/img/portfolio/<slug>-wizytowka.webp i <slug>-firmowa.webp (npm run images).
 */
export type DemoVersion = 'wizytowka' | 'firmowa';
export type Demo = {
  slug: string;
  name: string;
  industry: string;
  /** Opis wersji „Strona firmowa”. */
  text: string;
  /** Opis wersji „Wizytówka”. */
  textWiz: string;
  /** Podstrony wersji „Strona firmowa” (pierwsza = strona startowa, path ''; ostatnia = rezerwacja / zapisy). */
  pages: { path: string; label: string }[];
  /** Tekst przycisku rezerwacji w pasku na dole ekranu (telefon). */
  book: string;
};

export const demos: Demo[] = [
  {
    slug: 'beauty',
    book: 'Zarezerwuj wizytę',
    name: 'Atelier Malwa',
    industry: 'Salon kosmetyczny',
    text: 'Kosmetyka, paznokcie, brwi i rzęsy. Elegancki cennik, opinie klientek i prośba o termin.',
    textWiz: 'Najważniejsze zabiegi z cenami, godziny, mapa i telefon - wszystko na jednej stronie.',
    pages: [
      { path: '', label: 'Start' },
      { path: 'zabiegi', label: 'Zabiegi i cennik' },
      { path: 'o-nas', label: 'O nas' },
      { path: 'rezerwacja', label: 'Rezerwacja' },
    ],
  },
  {
    slug: 'trener',
    book: 'Umów trening próbny',
    name: 'Forma Od Podstaw',
    industry: 'Trener personalny',
    text: 'Treningi 1:1 i prowadzenie online. Pakiety, metoda pracy, postępy i zapis na trening próbny.',
    textWiz: 'Cennik treningów, krótko o trenerze i szybki kontakt telefoniczny.',
    pages: [
      { path: '', label: 'Start' },
      { path: 'oferta', label: 'Oferta' },
      { path: 'metoda', label: 'Metoda' },
      { path: 'zapisy', label: 'Zapisy' },
    ],
  },
  {
    slug: 'restauracja',
    book: 'Zarezerwuj stolik',
    name: 'Bistro Kminek',
    industry: 'Restauracja',
    text: 'Kuchnia sezonowa. Menu z zakładkami, danie dnia, przyjęcia i rezerwacja stolika.',
    textWiz: 'Krótkie menu, godziny otwarcia, mapa dojazdu i telefon do rezerwacji.',
    pages: [
      { path: '', label: 'Start' },
      { path: 'menu', label: 'Menu' },
      { path: 'o-nas', label: 'O nas i przyjęcia' },
      { path: 'rezerwacja', label: 'Rezerwacja' },
    ],
  },
  {
    slug: 'barber',
    book: 'Zarezerwuj wizytę',
    name: 'Brzytwa & Grzebień',
    industry: 'Barber shop',
    text: 'Klasyczny barber z charakterem. Strzyżenia, broda, golenie brzytwą i rezerwacja terminu.',
    textWiz: 'Cennik usług, godziny i telefon - klasyczna wizytówka zakładu.',
    pages: [
      { path: '', label: 'Start' },
      { path: 'cennik', label: 'Cennik' },
      { path: 'o-nas', label: 'O nas i zespół' },
      { path: 'rezerwacja', label: 'Rezerwacja' },
    ],
  },
  {
    slug: 'fizjo',
    book: 'Umów wizytę',
    name: 'Fizjo Równowaga',
    industry: 'Gabinet fizjoterapii',
    text: 'Spokojna, czytelna strona gabinetu. Terapie, zespół, cennik i zapis na pierwszą wizytę.',
    textWiz: 'Terapie z cenami, godziny przyjęć, mapa i telefon do rejestracji.',
    pages: [
      { path: '', label: 'Start' },
      { path: 'terapie', label: 'Terapie' },
      { path: 'zespol', label: 'Zespół' },
      { path: 'zapisy', label: 'Zapisy' },
    ],
  },
];

/**
 * Realizacje dla klientów w portfolio. Każda zastępuje w rotacji swojego kafelka („Strona firmowa”
 * albo „Wizytówka”) makietę z tej samej branży. Kafelki zmieniają się same, bez powtórek branż
 * (src/scripts/portfolio-pick.ts).
 *
 * Jak dodać: skopiuj przykład, usuń // i uzupełnij. Miniatura 800×500 (webp) do public/img/portfolio/.
 *  - version: 'wizytowka' albo 'firmowa' (w której zakładce ma się pokazać),
 *  - industry: branża - po niej działa blokada powtórek (pisz tak samo jak w makietach, np. 'Barber shop').
 */
export type Realizacja = {
  name: string;
  industry: string;
  version: DemoVersion;
  url: string;
  image: string;
  text: string;
};
export const realizacje: Realizacja[] = [
  // {
  //   name: 'Nazwa firmy',
  //   industry: 'Barber shop',
  //   version: 'firmowa',
  //   url: 'https://www.strona-klienta.pl/',
  //   image: '/img/portfolio/realizacja-nazwa.webp',
  //   text: 'Jedno zdanie: co dostał klient.',
  // },
];

export const demoUrl = (slug: string, version: DemoVersion, page = '') =>
  `/demo/${slug}/${version}/${page ? `${page}/` : ''}`;
export const demoImage = (slug: string, version: DemoVersion) => `/img/portfolio/${slug}-${version}.webp`;
/** Pakiet z configu odpowiadający wersji dema. */
export const demoPackage = (version: DemoVersion) =>
  packages.find((p) => p.id === (version === 'wizytowka' ? 'wizytowka' : 'strona-firmowa'))!;

/** Tabela porównawcza nad portfolio: [funkcja, Wizytówka, Strona firmowa]. true/false = ✓/-, tekst = wartość. */
export const packageComparison: [string, boolean | string, boolean | string][] = [
  ['Liczba stron', '1 strona', '3-5 podstron'],
  ['O firmie, usługi, kontakt, mapa dojazdu', true, true],
  ['Wersja mobilna', true, true],
  ['Rozbudowana oferta / cennik', false, true],
  ['Formularz z automatyczną odpowiedzią', false, true],
  ['Zapis zapytań do arkusza', false, true],
];

/**
 * Moje aplikacje (PWA) są na osobnej subdomenie (repo gerdziokoduje-apps).
 * Link „Aplikacje” w nagłówku i kafelek na stronie startowej prowadzą tutaj,
 * a stary adres /aplikacje przekierowuje public/_redirects.
 */
export const appsUrl = 'https://apps.gerdziokoduje.pl/';

/** Klucz publiczny Turnstile - ustawiany przy buildzie ze zmiennej TURNSTILE_SITE_KEY (patrz astro.config.mjs). Pusty = brak widgetu. */
export const turnstileSiteKey: string = import.meta.env.PUBLIC_TURNSTILE_SITE_KEY ?? '';
