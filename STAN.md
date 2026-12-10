# Stan prac - 10 grudnia 2026

## Repozytorium
- GitHub: `jakubgabriel2002-gif/GerdzioKoduje` (https://github.com/jakubgabriel2002-gif/GerdzioKoduje), publiczne.
- Commity i pushe idą na gałąź roboczą `claude/gerdzio-koduje-www-1lrm4t` (podgląd Cloudflare).
- Po zgodzie właściciela ta sama gałąź trafia na `main` = produkcja gerdziokoduje.pl (Cloudflare Pages).
- Innych repozytoriów nie używamy.

## Nad czym pracowaliśmy
- Strona marki gerdziokoduje.pl: oferta dla firm na stronie głównej, nawigacja z dymkami, dokumenty prawne.
- Pierwsza makieta dla klienta: Mamba Meble (`/podglad/mamba-meble/`), prywatna i zabezpieczona.

## Skończone (na `main`)
- Strona główna `/` pokazuje ofertę Dla firm, `/dla-firm` ma canonical na `/`.
- Nawigacja: Strony dla firm / Przykłady / Nauka z AI, „Moje aplikacje” w menu; dymki z animacją otwarcia.
- Podpowiedź po wejściu na stronę: „Nauka z AI - zapisz się na listę oczekujących” (zamknięcie zapamiętane w przeglądarce).
- Krótszy formularz zapytania (bez telefonu), trzy gwarancje „Bez ryzyka”, FAQ z danymi strukturalnymi.
- Odstąpienie od umowy: strona `/odstapienie`, `functions/api/withdraw.ts`, przycisk w stopce.
- Polityka prywatności i regulamin zaktualizowane (wersja 2026-12-09).
- Makieta Mamba Meble: 6 podstron (Start, Oferta, Realizacje, Jak pracujemy, Wycena, Kontakt), formularz na próbę.
- Poprawki Muse do makiety: bez „do uzupełnienia”, „Wycena po pomiarze”, bez opinii, nowy ekran sukcesu formularza.
- Zabezpieczenia podglądu (`functions/podglad/_middleware.ts`):
  - wejście tylko z kluczem, noindex, brak w sitemapie,
  - osobny klucz na osobę, data ważności (Mamba: do 24.12.2026),
  - mail i wpis w arkuszu „Podglądy” przy otwarciu (Apps Script, typ `preview-open`),
  - 5 błędnych kodów = blokada na 15 minut,
  - znak wodny na zdjęciach, blokada prawego przycisku i zapisu.
- Nowa wersja `automation/apps-script.gs` wdrożona przez właściciela.

## W trakcie
- Wysłanie linku do podglądu klientowi Mamba Meble (najpierw szybki test na telefonie).
- Sprawdzenie na produkcji, czy przychodzi mail o otwarciu podglądu.

## Decyzje
- Repozytorium zostaje publiczne; w repo tylko skróty SHA-256 kluczy, same klucze poza repo.
- Push na `main` tylko po wyraźnej zgodzie właściciela.
- W tekstach tylko zwykły myślnik „-”; bez numeracji sekcji; bez jasnego motywu.
- Płatności tylko Stripe; ceny 799 / 1499 / 100 zł; Nauka zostaje listą oczekujących.
- Makiety dla firm tylko po odpowiedzi i zgodzie klienta; bez wymyślonych danych i opinii.
- Powiadomienia mailowe o podglądzie zostają.

## Następne kroki
- Wysłać Mambie link z kluczem i poczekać na maila o otwarciu.
- Jeśli podgląd ma zobaczyć więcej osób: dorobić osobne klucze (wpis w `KEYS` w middleware).
- Po 24.12.2026 przedłużyć ważność klucza, jeśli klient potrzebuje więcej czasu.
- Po akceptacji klienta: przenieść makietę na docelową stronę firmy.
