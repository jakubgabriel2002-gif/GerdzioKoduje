/** Dane podglądu Mamba Meble (z Instagrama @mamba.meble.mva, stan 2026-12-09). Brakujące dane: „do uzupełnienia”. */
export const base = '/podglad/mamba-meble';
export const img = (name: string) => ({
  src: `${base}/img/${name}-1080.webp`,
  srcset: `${base}/img/${name}-640.webp 640w, ${base}/img/${name}-1080.webp 1080w`,
});
export const phone = '+48 796 364 913';
export const phoneHref = 'tel:+48796364913';
export const mail = 'meble.mva@gmail.com';
export const insta = 'https://www.instagram.com/mamba.meble.mva/';

export const pages = [
  { path: '', label: 'Start' },
  { path: 'oferta/', label: 'Oferta' },
  { path: 'realizacje/', label: 'Realizacje' },
  { path: 'jak-pracujemy/', label: 'Jak pracujemy' },
  { path: 'kontakt/', label: 'Kontakt' },
];
export const url = (path: string) => `${base}/${path}`;

export const offer = [
  { id: 'kuchnie', name: 'Kuchnie na wymiar', text: 'Zabudowa pod sufit, wnęki na AGD, blaty i oświetlenie pod szafkami. Projekt pod Twoje wymiary i sposób gotowania.', photo: 'kuchnia-u', h: 1080, alt: 'Kuchnia w kształcie U z drewnianymi frontami i jasnym blatem' },
  { id: 'szafy', name: 'Szafy na wymiar', text: 'Szafy wnękowe pod sufit, z szufladami, półkami i drążkami tam, gdzie ich potrzebujesz.', photo: 'szafa-dab', h: 1440, alt: 'Szafa wnękowa pod sufit z dębowymi frontami i czarnymi uchwytami' },
  { id: 'zabudowy', name: 'Zabudowy na wymiar', text: 'Przedpokoje, łazienki, spiżarnie, komody i zabudowy AGD. Także meble łączone, np. szafa z biurkiem.', photo: 'przedpokoj-dab', h: 1440, alt: 'Zabudowa przedpokoju w dębie z ławką i wnęką' },
];

export const steps = [
  { name: 'Pomiar', text: 'Mierzymy wnętrze co do milimetra. Na start wystarczą Twoje wymiary w wiadomości.' },
  { name: 'Projekt indywidualny', text: 'Układ, materiały, okucia i uchwyty dobrane do tego, jak korzystasz z mebli.' },
  { name: 'Wizualizacja 3D', text: 'Widzisz meble w swoim wnętrzu, zanim ruszy produkcja.' },
  { name: 'Własna produkcja', text: 'Meble powstają w naszym warsztacie. Czas produkcji to około 45 dni roboczych.' },
  { name: 'Montaż', text: 'Montujemy u Ciebie i zabezpieczamy podłogi na czas montażu.' },
];

export type Work = { photo: string; alt: string; label: string; kind: 'Kuchnie' | 'Szafy' | 'Zabudowy' };
export const works: Work[] = [
  { photo: 'kuchnia-l', alt: 'Kuchnia w kształcie L z matowymi frontami greige i drewnianymi szafkami wiszącymi', label: 'Kuchnia w kształcie L, zabudowa pod sufit', kind: 'Kuchnie' },
  { photo: 'kuchnia-u', alt: 'Kuchnia w kształcie U z drewnianymi frontami i zaokrąglonym blatem', label: 'Kuchnia w kształcie U z wyspą', kind: 'Kuchnie' },
  { photo: 'szafa-czerwona', alt: 'Szafa w fornirze z czerwonym wnętrzem i szufladami', label: 'Szafa z kolorowym wnętrzem', kind: 'Szafy' },
  { photo: 'szafa-dab', alt: 'Szafa wnękowa pod sufit z dębowymi frontami i czarnymi uchwytami', label: 'Szafa wnękowa pod sufit', kind: 'Szafy' },
  { photo: 'szafa-nisza', alt: 'Szafa pod sufit z podświetloną niszą i biurkiem', label: 'Szafa z podświetloną niszą', kind: 'Szafy' },
  { photo: 'szafa-biurko', alt: 'Biała szafa z szufladami i dębowym biurkiem w jednej zabudowie', label: 'Szafa z biurkiem', kind: 'Zabudowy' },
  { photo: 'przedpokoj-wieszaki', alt: 'Przedpokój z drewnianą ścianą, wieszakami i podświetleniem', label: 'Przedpokój z wieszakami', kind: 'Zabudowy' },
  { photo: 'przedpokoj-dab', alt: 'Zabudowa przedpokoju w dębie z ławką i wnęką', label: 'Przedpokój z ławką', kind: 'Zabudowy' },
];
