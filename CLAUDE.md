# Gerdzio Koduje — zasady projektu

Strona gerdziokoduje.pl (Astro, statycznie, Cloudflare Pages) i dema dla firm (`src/demos/<firma>/`).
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

### Wymagane
- **Tokeny przed widokami.** Strona marki: `src/styles/tokens.css` — baza `#09090b`, jedna powierzchnia,
  ciepła biel `#f4f4ef`, linie 1 px `rgba(255,255,255,.08)` / `.16`, JEDEN akcent `#22e07a` tylko do akcji
  i kluczowych detali. Dema: zmienne `--d-*` w `src/demos/<firma>/theme.css` (w tym `--d-line-strong`).
- **Siatka i krawędzie:** struktura z linii 1 px (hairline), asymetryczne układy, moduły z linią u góry
  zamiast pudełek. Promienie małe (4–8 px).
- **Typografia:** kontrast skali — hero `--display: clamp(2.8rem, …, 6.5rem)`, tracking `-0.035em`, zwarta
  interlinia. Nagłówki i tekst: Bricolage Grotesque; dane, ceny, indeksy, etykiety: JetBrains Mono.
  Etykiety techniczne: wersaliki, 11 px, `letter-spacing: .12em`, indeksy `01 / 06` (komponent `SectionHead`).
- **Głębia:** delikatne ziarno (SVG noise ~4%) zamiast płaskiego koloru; światło tylko w jednym punkcie.
- **Mikrointerakcje z umiarem:** reflektor pod kursorem, maskowane odsłanianie nagłówków, przypięte sekcje
  (np. „Proces”) — animujemy tylko transform / opacity / clip-path, zawsze z `prefers-reduced-motion`.
- **Ruch przy przewijaniu:** jeden spokojny ruch na blok (`src/scripts/reveal.ts`, dema: `DemoLayout`).
- **Copy:** konkretne parametry (ceny, czasy, zakres), bez pustych przymiotników.

### Proces
1. Najpierw tokeny (kolory, typografia, siatka, krzywe ruchu), potem komponenty.
2. Po zmianie: `npm run build`, podgląd i zrzuty ekranu na 390 px i 1440 px; krytyczna ocena
   przeładowania, kontrastu i rytmu sekcji; brak poziomego przewijania.
3. Kod gotowy na produkcję — bez zaślepek i niedokończonych sekcji.

## Praca z repozytorium
- Gałąź robocza → podgląd Cloudflare; `main` = produkcja (push na `main` tylko po zgodzie właściciela).
- Dane i ceny: `src/config.ts`. Formularze: `functions/api/*` + Apps Script (`automation/`).
