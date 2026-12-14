# Gerdzio Koduje — zasady projektu

Strona gerdziokoduje.pl (Astro, statycznie, Cloudflare Pages): agent AI dla firm. Tworzenia stron dla firm już nie oferujemy.
Teksty po polsku. Mobile first — wszystko najpierw pod telefon (iPhone), potem komputer.

## Anti-AI-Slop: obowiązkowe zasady wyglądu

Na podstawie audytu „Eliminacja AI Slop i architektura autorskiego web designu”. Każda zmiana wyglądu musi je spełniać.

### Zakazane (zero tolerancji)
- Domyślne palety Tailwind (fiolet/indygo na granatowym tle), neonowe poświaty (glow) wokół kart i logo.
- Schemat: wyśrodkowany tekst → 3 identyczne karty z ikoną w kółku → naprzemienne bloki 50/50.
- Wszystko w kartach z cieniem i dużym zaokrągleniem; pigułki „New ✨” nad nagłówkami; ikony bez kontekstu.
- Generyczny copywriting („Rewolucjonizujemy…”, „Kompleksowe rozwiązanie…”, „Odblokuj potencjał…”).
- Wjazd każdego elementu osobno z dołu/boku przy przewijaniu; karty „podskakujące” o 4 px na hover.
- Domyślny font Inter bez charakteru.
- **Indeksy i numeracja sekcji — NIGDZIE i NIGDY:** etykiety typu „01 / 06 — OFERTA”, liczniki „01 / 04”,
  numery „01 — Dla firm”, „A — Pakiet”, numerowane kolumny w listach. Nie dodawać ich w żadnej formie.

### Wymagane
- **Tokeny przed widokami.** Strona marki: `src/styles/tokens.css` — czerń `#0b0b0c`, jasny `#f5f5f2`,
  JEDEN akcent `#22e07a` tylko na głównym przycisku, cenach i ważnych liczbach (tekst na zielonym zawsze czarny).
- **Rytm sekcji (home i /agent):** sekcje na zmianę `tone-dark` (#0b0b0c) i `tone-light` (#f5f5f2), hero ciemne.
  Karty (`.card`): na czerni cienka zielona ramka, na jasnym białe z szarą ramką. Przejścia: prosta krawędź albo
  cienka zielona linia — bez gradientów i fal. Formularz diagnozy jako jasna karta na czerni.
- **Siatka i krawędzie:** struktura z linii 1 px (hairline), asymetryczne układy, moduły z linią u góry
  zamiast pudełek. Promienie małe (4–8 px).
- **Typografia:** kontrast skali — hero `--display: clamp(2.8rem, …, 6.5rem)`, tracking `-0.035em`, zwarta
  interlinia. Nagłówki i tekst: Bricolage Grotesque; dane, ceny, drobne etykiety: JetBrains Mono.
  Nagłówek sekcji: komponent `SectionHead` (sam tytuł + lead, bez etykiet z indeksami). Drobne etykiety mono
  (wersaliki, 11 px, `letter-spacing: .12em`) tylko jako opisy danych, np. „Makieta”, „Odpowiedź”.
- **Głębia:** delikatne ziarno (SVG noise ~4%) zamiast płaskiego koloru; światło tylko w jednym punkcie.
- **Logo 3D w hero (strona główna):** przy przewijaniu rozpada się na boki i znika, zanim hero zniknie;
  po powrocie na górę składa się z powrotem (`src/scripts/logo3d.ts`). Nie jest tłem dalszej części strony.
- **Mikrointerakcje z umiarem:** reflektor pod kursorem, maskowane odsłanianie nagłówków, przypięte sekcje
  (np. „Proces”) — animujemy tylko transform / opacity / clip-path, zawsze z `prefers-reduced-motion`.
- **Ruch przy przewijaniu:** jeden spokojny ruch na blok (`src/scripts/reveal.ts`).
- **Copy:** konkretne parametry (ceny, czasy, zakres), bez pustych przymiotników.

### Proces
1. Najpierw tokeny (kolory, typografia, siatka, krzywe ruchu), potem komponenty.
2. Po zmianie: `npm run build`, podgląd i zrzuty ekranu na 390 px i 1440 px; krytyczna ocena
   przeładowania, kontrastu i rytmu sekcji; brak poziomego przewijania.
3. Kod gotowy na produkcję — bez zaślepek i niedokończonych sekcji.

## Praca z repozytorium
- Gałąź robocza → podgląd Cloudflare; `main` = produkcja (push na `main` tylko po zgodzie właściciela).
- Dane i ceny: `src/config.ts`. Formularze: `functions/api/*` + Apps Script (`automation/`).
