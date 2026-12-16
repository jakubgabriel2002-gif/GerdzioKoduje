# Gerdzio Koduje — zasady projektu

Strona gerdziokoduje.pl (Astro, statycznie, Cloudflare Pages): agent AI dla firm. Tworzenia stron dla firm już nie oferujemy.
**Jedna strona, jeden cel:** zgłoszenie na darmową diagnozę agenta AI (`src/pages/index.astro`). Bez podstron w głównym
przepływie i bez menu: hero → nagranie 16:9 → formularz diagnozy → przykłady → FAQ → stopka (Nauka = naffy.io,
aplikacje jako portfolio, regulamin, polityka). `/agent` i `/wycena` przekierowują na `/#diagnoza`. Strony `/zamow/*`
(płatność Stripe) są poza przepływem - link wysyłam klientowi po diagnozie.
**Żadnych cen na publicznych stronach** (także „0 zł” i kosztów Muse): wycena jest indywidualna, po diagnozie.
Klientów pozyskujemy przez formularz; e-mail zostaje w stopce. Przycisk „Odstąp od umowy” w stopce tylko na
stronach /zamow/* (tam zawiera się umowę), na publicznych stronach go nie ma (zostaje link w regulaminie).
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
- **Tokeny przed widokami.** Strona marki: `src/styles/tokens.css` — czerń `#0b0b0c`, tekst `#f5f5f2`,
  JEDEN akcent `#22e07a` tylko na przyciskach (z czarnym tekstem), cenach (`.price-hl`: czarny tekst na zielonym) i akcentach.
- **Gradient łańcuchowy zamiast sekcji biało-czarnych** (decyzja właściciela, 15.12.2026). Każda sekcja ma pionowy
  gradient od koloru, na którym skończyła się poprzednia: hero `#0B0B0C→#0A140E`, nagranie `→#071A10`, formularz
  `→#0A2E1B`, przykłady `→#0C4426`, FAQ `→#0E5A32`, stopka `#0E5A32→#082616` (`.sec--*` w global.css, `--g-*` w tokens.css).
  Bez jasnych sekcji, bez animowania gradientu; ziarno SVG usuwa pasy. Karty i formularz: ciemne, półprzezroczyste
  (`--card-bg`, `.card`, `.form-card`), bez cieni i poświat.
- **Siatka i krawędzie:** struktura z linii 1 px (hairline), asymetryczne układy, moduły z linią u góry
  zamiast pudełek. Promienie małe (4–8 px).
- **Typografia:** nagłówki, przyciski i ceny w JetBrains Mono (800, ciasny tracking); tekst bieżący proporcjonalny
  (Bricolage Grotesque) 17 px. Hero `--display` mieści „przygotowuje.” na 390 px. Nagłówek sekcji: sam tytuł + lead,
  bez etykiet z indeksami. Drobne etykiety mono (wersaliki) tylko jako opisy danych.
- **Telefon:** przyciski min. 48 px (`--tap`), pola formularza min. 16 px (iPhone nie powiększa), przyklejony przycisk
  „Darmowa diagnoza” na dole (`StickyCta`) chowa się, gdy widać hero, formularz albo stopkę.
- **Głębia:** delikatne ziarno (SVG noise ~4%) zamiast płaskiego koloru; światło tylko w jednym punkcie.
- **Nagrania:** `VideoEmbed` - plakat, odtwarzacz YouTube (nocookie) / Vimeo / mp4 ładowany dopiero po kliknięciu.
  Adresy w `src/config.ts` (`glowneNagranie`, `przyklady`).
- **Mikrointerakcje z umiarem:** maskowane odsłanianie nagłówków, przypięte bloki — animujemy tylko transform / opacity / clip-path, zawsze z `prefers-reduced-motion`.
- **Ruch przy przewijaniu:** jeden spokojny ruch na blok (`src/scripts/reveal.ts`).
- **Copy:** konkretne parametry (czasy, zakres; bez cen), bez pustych przymiotników.

### Proces
1. Najpierw tokeny (kolory, typografia, siatka, krzywe ruchu), potem komponenty.
2. Po zmianie: `npm run build`, podgląd i zrzuty ekranu na 390 px i 1440 px; krytyczna ocena
   przeładowania, kontrastu i rytmu sekcji; brak poziomego przewijania.
3. Kod gotowy na produkcję — bez zaślepek i niedokończonych sekcji.

## Praca z repozytorium
- Gałąź robocza → podgląd Cloudflare; `main` = produkcja (push na `main` tylko po zgodzie właściciela).
- Dane i ceny: `src/config.ts`. Formularze: `functions/api/*` + Apps Script (`automation/`).
