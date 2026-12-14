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
  oneLiner: 'Robię System Pierwszej Odpowiedzi: klient wysyła zapytanie, w kilka sekund dostaje potwierdzenie, a zgłoszenie zapisuje się u Ciebie w jednym miejscu. Ty pracujesz, a żadne zapytanie nie przepada.',
  podgladDni: '1-2',
  terminRealizacjiMaxDni: 7,
  miejscaStartowe: 5,
  wolneMiejsca: 5,
};

/** Ceny startowe (`promoPrice` w pakietach) obowiązują, dopóki są wolne miejsca. */
export const promoActive = () => oferta.wolneMiejsca > 0;

/**
 * „Dlaczego szybkość wygrywa” - tylko liczby ze sprawdzonym źródłem.
 * Dopisując nową, podaj źródło i rok badania tak, jak są w oryginale.
 */
export const speedStats: { value: string; text: string; source: string }[] = [
  { value: '79%', text: 'klientów wybiera firmę, która odpowiada najszybciej', source: 'Invoca, Buyer Experience Report 2026 (klienci w USA)' },
  { value: '62%', text: 'połączeń do małych firm zostaje bez odpowiedzi', source: '411 Locals, badanie 85 firm, 2016' },
];

/**
 * Nagranie „Jak działa System Pierwszej Odpowiedzi” (ok. 40 s, pion).
 * Wrzuć plik do public/video/ i wpisz ścieżki, np. src: '/video/system.mp4', poster: '/video/system.webp'.
 * Pusty `src` = zamiast odtwarzacza ramka „Nagranie pojawi się wkrótce”.
 */
export const systemVideo = { src: '/video/system.mp4', poster: '/video/system.webp' };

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

/** Nawigacja główna - cztery linki widoczne od razu, także na telefonie. */
export const nav = [
  { label: 'Agent AI', href: '/agent' },
  { label: 'Nauka', href: learnUrl },
  { label: 'Aplikacje', href: appsUrl },
  { label: 'Strony', href: '/strony' },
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
    lead: `${agent.diagnozaMin} minut rozmowy. Sprawdzam, ile zapytań dostajesz, skąd przychodzą i czy agent ma u Ciebie sens.`,
    features: ['rozmowa online lub telefon', 'ocena, czy pilotaż ma sens', 'bez zobowiązań'],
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

/** Pakiety. Cena to liczba w zł (pełne złote, np. 799) - na stronie wyświetlana jako „od …”. */
export type Pkg = {
  id: string;
  name: string;
  /** Cena „od” w zł. Brak ceny = pakiet wyceniany indywidualnie. */
  price?: number;
  /** Cena startowa w zł (dopóki `oferta.wolneMiejsca` > 0); `price` pokazuje się wtedy przekreślona. */
  promoPrice?: number;
  /** Pakiet bez darmowego podglądu (zamawiany od razu). */
  noPreview?: boolean;
  /** Płatność - dopisek przy pakiecie. */
  payment?: string;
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
    promoPrice: 499,
    noPreview: true,
    cta: 'Zamów wizytówkę',
    payment: 'Płatność: 50% na start i 50% po publikacji.',
    headline: 'Wystarczy Ci prosta strona?',
    summary: 'Jedna strona z najważniejszymi informacjami: o firmie, usługi, kontakt, mapa dojazdu. Wersja mobilna.',
    features: ['1 strona', 'o firmie', 'usługi', 'kontakt', 'mapa dojazdu', 'wersja mobilna'],
    inForm: true,
  },
  {
    id: 'strona-firmowa',
    name: 'Strona firmowa',
    price: 1499,
    promoPrice: 1000,
    featured: true,
    badge: 'Polecana',
    headline: 'Strona firmowa z Systemem Pierwszej Odpowiedzi',
    summary: 'Pełna strona z Systemem Pierwszej Odpowiedzi: klient od razu dostaje potwierdzenie, a zapytania zbierają się w jednym miejscu.',
    effects: [
      'Klient wysyła zapytanie o każdej porze i w kilka sekund dostaje potwierdzenie',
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

/** Cena, którą płaci klient teraz: startowa, dopóki są wolne miejsca, potem standardowa. */
export const currentPrice = (p: Pkg) => (promoActive() && p.promoPrice !== undefined ? p.promoPrice : p.price);

/** Najniższa aktualna cena „od” spośród stron (bez abonamentu Opieka) - np. do kafelka „Dla firm”. */
export const minPackagePrice = () =>
  Math.min(...packages.filter((p) => p.inForm && p.price !== undefined && !p.period).map((p) => currentPrice(p)!));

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
    a: `Tak. Przy stronie firmowej przygotowuję stronę główną Twojej firmy w ${oferta.podgladDni} dni. Jeśli Ci się nie spodoba, nic nie płacisz i niczego nie podpisujesz. Wizytówki robię bez podglądu.`,
  },
  { q: 'Co muszę przygotować?', a: 'Listę usług, kilka zdjęć i dane kontaktowe. Resztę biorę na siebie.' },
  {
    q: 'Ile to trwa?',
    a: `Podgląd w ${oferta.podgladDni} dni. Gotowa strona maksymalnie w ${oferta.terminRealizacjiMaxDni} dni od akceptacji - zwykle dużo szybciej, bo każde zlecenie traktuję priorytetowo.`,
  },
  { q: 'Czy strona i domena są moje?', a: 'Tak, domena zawsze jest rejestrowana na Ciebie.' },
  {
    q: 'Jak wygląda płatność?',
    a: 'Strona firmowa: 50% po akceptacji podglądu, 50% po oddaniu strony. Wizytówka: 50% na start, 50% po publikacji.',
  },
  {
    q: 'Czy system działa poza godzinami pracy?',
    a: 'Tak. Klient dostaje potwierdzenie o każdej porze, także wieczorem i w weekend, a zgłoszenie czeka na Ciebie w jednym miejscu.',
  },
  {
    q: 'Co się stanie, gdy klient napisze do kilku firm naraz?',
    a: 'Zwykle wybierze tę, która odpowie pierwsza. Potwierdzenie z Systemu Pierwszej Odpowiedzi wychodzi w kilka sekund, więc to Twoja firma odpowiada pierwsza.',
  },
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
  ['System Pierwszej Odpowiedzi (formularz z automatycznym potwierdzeniem)', false, true],
  ['Zapis zapytań do arkusza', false, true],
];

/** Klucz publiczny Turnstile - ustawiany przy buildzie ze zmiennej TURNSTILE_SITE_KEY (patrz astro.config.mjs). Pusty = brak widgetu. */
export const turnstileSiteKey: string = import.meta.env.PUBLIC_TURNSTILE_SITE_KEY ?? '';

/**
 * Aplikacje pokazywane na /nauka („Zobacz, co buduję na żywo”).
 * Źródło prawdy: apps.json w repo gerdziokoduje-apps - po dodaniu tam nowej aplikacji dopisz ją też tutaj.
 */
export const liveApps: { name: string; text: string; href: string; icon: string; status: string }[] = [
  {
    name: 'Impuls',
    text: 'Tracker nawyków bez poczucia winy: 3 poziomy wykonania, dni regeneracji i liczniki „dni bez…”. Dane tylko na Twoim telefonie.',
    href: 'https://apps.gerdziokoduje.pl/impuls/',
    icon: 'https://apps.gerdziokoduje.pl/impuls/icon-192.png',
    status: 'wersja testowa',
  },
  {
    name: 'Koszyk',
    text: 'Wspólna lista zakupów dla rodziny i współlokatorów. Zmiany widać na żywo, nawet w sklepie bez zasięgu.',
    href: 'https://apps.gerdziokoduje.pl/koszyk/',
    icon: 'https://apps.gerdziokoduje.pl/koszyk/icon-192.png',
    status: 'wersja testowa',
  },
];

/**
 * Nauka - lista oczekujących: opcje pola „Co Cię interesuje?”.
 * UWAGA: ta sama lista jest w functions/api/waitlist.ts (walidacja) - zmieniaj w obu miejscach.
 */
export const learnInterests = ['Materiały', 'Kurs', 'Mentoring 1:1'];

export const learnFaq = [
  { q: 'Czy to tylko o stronach internetowych?', a: 'Nie. Strony firmowe to jeden z tematów. Uczę budować z AI aplikacje webowe, mobilne i desktopowe, automatyzacje i agentów AI w biznesie, a tematów będzie więcej.' },
  { q: 'Czy muszę umieć programować?', a: 'Nie. Zaczynamy od pomysłu, a AI jest Twoim pomocnikiem. Pokazuję, jak z nim pracować, żeby rozumieć, co powstaje.' },
  { q: 'Co dostanę po zapisie?', a: 'Od razu darmową checklistę budowania z AI: na stronie i w PDF, link przychodzi też mailem. Potem dam znać, gdy ruszą materiały, kurs i mentoring.' },
  { q: 'Kiedy start?', a: 'Termin i cenę podam najpierw osobom z listy oczekujących. Konkretnej daty jeszcze nie ma.' },
  { q: 'Czy lista jest płatna?', a: 'Nie. Zapis jest darmowy i bez zobowiązań. Wypisujesz się jedną odpowiedzią na maila.' },
];
