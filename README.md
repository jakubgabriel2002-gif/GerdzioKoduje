# gerdziokoduje.pl

Strona **Gerdzio Koduje** dla firm: jedna strona, jeden cel - zgłoszenie na darmową diagnozę agenta AI (agent przygotowuje szkice, właściciel je zatwierdza). W stopce: Nauka (naffy.io), Aplikacje (portfolio), regulamin i polityka. Zgłoszenia trafiają do Arkusza Google i mailem do właściciela (Apps Script).

- **Astro** (strona statyczna, bez frameworka UI), zwykły CSS z custom properties
- **JetBrains Mono** self-hosted (`@fontsource`), zero Google Fonts / CDN
- **Cloudflare Pages** (hosting) + **Pages Functions** (`/functions/api/*`, backend formularzy)
- **Google Apps Script** (arkusz + automatyczne maile), **Cloudflare Turnstile** (antyspam)
- Wszystko w darmowych planach.

---

## Uruchomienie lokalne

Wymagany Node.js **22.23+** (wersja jest w `.nvmrc`).

```bash
npm install
npm run dev          # http://localhost:4321 — podgląd na żywo (bez /api)
npm run build        # buduje stronę do dist/
npm run preview      # podgląd zbudowanej strony
```

Formularze (`/api/diagnoza`, `/api/withdraw`) i webhook Stripe (`/api/stripe-webhook`) działają tylko w środowisku Cloudflare. Żeby przetestować je lokalnie:

```bash
cp .env.example .dev.vars   # uzupełnij APPS_SCRIPT_URL i APPS_SCRIPT_SECRET
npm run cf:dev              # build + Wrangler: http://localhost:8788
```

Bez `TURNSTILE_SECRET` weryfikacja antyspamowa jest pomijana (tryb dev).

---

## Struktura folderów

```
├─ astro.config.mjs        konfiguracja Astro (domena, sitemap, klucz Turnstile)
├─ .env.example            opis wszystkich zmiennych środowiskowych
├─ public/                 pliki kopiowane 1:1 (favicony, og.png, robots.txt, _headers, miniatury)
├─ scripts/
│  └─ generate-images.mjs  generuje og.png, favicony PNG i miniatury dem (Playwright)
├─ src/
│  ├─ config.ts            ← WSZYSTKIE teksty i dane do zmiany (nagrania, przykłady, FAQ, linki, e-mail)
│  ├─ data/cennik.ts       ceny agenta i wolne miejsca (wspólne dla strony i płatności Stripe)
│  ├─ styles/              tokens.css (kolory, rozmiary), global.css
│  ├─ layouts/             BaseLayout (strona marki), Head (meta/OG)
│  ├─ components/          Lockup, Header, Footer, VideoEmbed (nagrania), StickyCta (przycisk na dole na telefonie)
│  │  └─ forms/            DiagnozaForm, Turnstile
│  ├─ scripts/form.ts      wysyłka formularzy przez fetch (progressive enhancement)
│  └─ pages/               / (jedna strona: hero, nagranie, diagnoza, przykłady, FAQ), poza przepływem: /zamow/*,
│                          /regulamin, /polityka-prywatnosci, /odstapienie, /dziekuje, /nauka/checklista, 404
├─ functions/
│  ├─ _lib/                walidacja, Turnstile, wysyłka do Apps Script, odpowiedzi
│  └─ api/                 diagnoza.ts, withdraw.ts, checkout.ts, stripe-webhook.ts, turnstile-key.ts
└─ automation/
   ├─ apps-script.gs       skrypt Google (arkusz + maile)
   └─ README.md            instrukcja wdrożenia krok po kroku
```

---

## Jak zmieniać ceny i teksty

Prawie wszystko jest w **`src/config.ts`**:

| Co | Gdzie w `config.ts` |
|---|---|
| ceny i wolne miejsca (pilotaż, wdrożenie, opieka) - tylko na prywatnych stronach `/zamow/*` i w płatności Stripe | `src/data/cennik.ts` |
| minimum zapytań, próbka, dni pilotażu, konto Muse | `agent` |
| główne nagranie pod nagłówkiem (adres, plakat) | `glowneNagranie` |
| krótkie nagrania w „Przykładach” (tytuł, opis, adres, plakat, proporcje) | `przyklady` |
| zakres agenta | `agentScope` |
| pytania FAQ (pytanie o cenę pilotażu jest w `src/pages/index.astro`; kwot nie pokazujemy publicznie - cena po diagnozie) | `agentFaq` |
| opcje „ile zapytań tygodniowo” | `diagnozaVolumes` (ta sama lista w `functions/api/diagnoza.ts` i `VOLUMES` w Apps Script) |
| link NAUKA w stopce (naffy.io) i portfolio aplikacji | `learnUrl`, `appsUrl` |
| e-mail kontaktowy | `site.email` (zapisany w dwóch częściach, składany w przeglądarce — ochrona przed botami) |

**Nagrania:** adres może być linkiem do YouTube (watch, youtu.be, shorts), Vimeo albo plikiem `.mp4` wrzuconym do
`public/video/`. YouTube i Vimeo ładują się dopiero po kliknięciu plakatu; plik `.mp4` to zwykły odtwarzacz bez
autoodtwarzania, który wczytuje tylko metadane (przykłady dopiero, gdy są blisko ekranu). Pusty adres = plakat
z napisem „Nagranie wkrótce”. Plik do sieci: H.264 + AAC z `-movflags +faststart` (720p, CRF 25-26).
Plakat (`poster`) to obrazek w `public/img/video/` (16:9 dla głównego nagrania, 9:16 dla pionowych przykładów);
pusty = plakat rysowany w kodzie.

### Aplikacje

Aplikacje są na **apps.gerdziokoduje.pl** (osobne repo `gerdziokoduje-apps`, tam jest instrukcja dodawania).
Link „Aplikacje” w nagłówku i kafelek na stronie startowej prowadzą na adres `appsUrl` z `src/config.ts`,
a stary adres `/aplikacje` przekierowuje `public/_redirects`.

Teksty sekcji (np. „O mnie”, hero) są w `src/components/home/*.astro`, a strona Nauka w `src/pages/nauka.astro`.
Kolory marki: `src/styles/tokens.css`.

Po zmianie logo lub dem odśwież grafiki (opcjonalnie):

```bash
npm i -D playwright && npx playwright install chromium   # jednorazowo
npm run build && npm run images
```

---

## Płatności za agenta (Stripe)

Pilotaż, wdrożenie i opiekę klient zamawia na stronie (`/zamow/<usługa>/` → `/api/checkout` → Stripe Checkout) i płaci
z góry w całości (opieka jako subskrypcja). Ceny: `src/data/cennik.ts`. Webhook `/api/stripe-webhook` zapisuje wpłatę
w arkuszu („Płatności”), a klient dostaje mailem potwierdzenie zakupu.
Konfiguracja krok po kroku: **[automation/README.md → Płatności za agenta przez Stripe](automation/README.md#płatności-za-agenta-przez-stripe)**.

## Statystyki odwiedzin (Cloudflare Web Analytics)

Darmowe, bez ciasteczek — nie wymagają banera cookies. Włączasz je w panelu, bez zmian w kodzie:

1. Cloudflare → **Workers & Pages** → projekt **gerdziokoduje** → zakładka **Metrics** (albo **Analytics**).
2. W sekcji **Web Analytics** kliknij **Enable**.
3. Przy następnym wdrożeniu Cloudflare sam doda skrypt statystyk do strony. Dane zobaczysz w tej samej zakładce (oraz w **Analytics & Logs → Web Analytics**).

Polityka prywatności już opisuje te statystyki.

## Wdrożenie na Cloudflare Pages

1. Wypchnij repo na GitHub (patrz niżej).
2. <https://dash.cloudflare.com> → **Workers & Pages → Create → Pages → Connect to Git** → wybierz repozytorium.
3. Ustawienia buildu:
   - **Framework preset:** Astro
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Production branch:** `main`
4. **Environment variables** (Settings → Variables and Secrets, środowisko Production):

   | Zmienna | Opis | Typ |
   |---|---|---|
   | `APPS_SCRIPT_URL` | URL aplikacji Apps Script (`…/exec`) | Text |
   | `APPS_SCRIPT_SECRET` | wspólny sekret z Apps Script | Secret |
   | `TURNSTILE_SITE_KEY` | publiczny klucz Turnstile (używany przy buildzie) | Text |
   | `TURNSTILE_SECRET` | sekretny klucz Turnstile | Secret |
   | `NODE_VERSION` | opcjonalnie `22.23.5`, jeśli build nie odczyta `.nvmrc` | Text |

5. **Save and Deploy.** Folder `functions/` zostanie automatycznie wdrożony jako Pages Functions.

Klucze Turnstile: **Cloudflare → Turnstile → Add widget**, domeny `gerdziokoduje.pl`, `www.gerdziokoduje.pl` i `gerdziokoduje.pages.dev`, tryb **Managed**. Klucz publiczny strona pobiera na żywo z `/api/turnstile-key`, więc zmiana kluczy działa bez nowego builda (wystarczy zapisać zmienne).

### Domena gerdziokoduje.pl

Domena jest w Cloudflare i podpięta pod projekt Pages (Custom domains: `gerdziokoduje.pl` i `www.gerdziokoduje.pl`).
Głównym adresem jest **`https://gerdziokoduje.pl`** (bez www) — tak jest ustawiony `site` w `astro.config.mjs` (canonical, sitemap, Open Graph).

Przekierowanie na główny adres (z `www.` i z `gerdziokoduje.pages.dev`) robi `functions/_middleware.ts`.
Włącza się zmienną w Cloudflare: **Settings → Variables and Secrets → `CANONICAL_HOST` = `gerdziokoduje.pl`** (Text) → Retry deployment.
Formularze i webhooki (`/api/*`) oraz podglądy gałęzi nie są przekierowywane.

Po zmianie domeny pamiętaj o adresach poza kodem: hostnames w Turnstile, URL webhooka w Stripe, `SITE_URL` w Apps Script.

### Subdomena apps.gerdziokoduje.pl (aplikacje)

Aplikacje PWA trzymamy w **osobnym projekcie Cloudflare Pages** podpiętym pod `apps.gerdziokoduje.pl`
(Workers & Pages → projekt aplikacji → Custom domains → `apps.gerdziokoduje.pl`). Rekord DNS Cloudflare dodaje sam.
Na stronie głównej prowadzą tam link „Aplikacje” w nagłówku i kafelek „Moje aplikacje” (`appsUrl` w `src/config.ts`).

### Wdrożenie Apps Script

Pełna instrukcja: **[automation/README.md](automation/README.md)** (arkusz → skrypt → sekret → wdrożenie → zmienne w Cloudflare → test).

---

## GitHub

Repozytorium: `jakubgabriel2002-gif/GerdzioKoduje`. Prace są na gałęzi roboczej; Cloudflare buduje produkcję z `main`, więc po scaleniu gałęzi do `main` strona sama się wdroży.

Gdybyś chciał przenieść projekt do osobnego prywatnego repo `gerdziokoduje-www`:

```bash
gh repo create gerdziokoduje-www --private --source=. --remote=www
git push www HEAD:main
```

(bez `gh`: utwórz puste prywatne repo na github.com, potem `git remote add www git@github.com:<login>/gerdziokoduje-www.git && git push www HEAD:main`).

---

## Codzienny workflow

```bash
# 1. zmiana (np. cena w src/config.ts)
npm run dev                 # sprawdź lokalnie
# 2. commit
git add -A
git commit -m "zmiana: cena pilotażu"
# 3. push
git push
```

Push na `main` = automatyczny build i wdrożenie na Cloudflare (ok. 1–2 min). Push na inną gałąź tworzy podgląd pod osobnym adresem `*.pages.dev`.

---

## Do weryfikacji przed startem

- **Regulamin usług** (`src/pages/regulamin.astro`) to szablon przygotowany na podstawie ustaleń (diagnoza pisemna, próbka, pilotaż ze zwrotem, wdrożenie, opieka, płatność z góry przez Stripe) — **zweryfikuj go przed użyciem**, najlepiej z prawnikiem. Datę wersji zmieniasz w `src/config.ts` (`terms`).
- **Polityka prywatności** (`src/pages/polityka-prywatnosci.astro`) ma uzupełnione dane, ale warto **zweryfikować treść** — najlepiej z prawnikiem lub na podstawie aktualnych wytycznych UODO. Nie jest to porada prawna. Przy zmianach aktualizuj datę na górze dokumentu.
- Adresy nagrań i plakatów w `config.ts` (`glowneNagranie`, `przyklady`) - na razie puste, strona pokazuje „Nagranie wkrótce”.
