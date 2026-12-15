> **Ważne po każdej zmianie `apps-script.gs`:** wklej nowy kod w edytorze Apps Script, zapisz, a potem
> **Wdróż → Zarządzaj wdrożeniami → ołówek (Edytuj) → Wersja: Nowa wersja → Wdróż**.
> Bez nowej wersji wdrożenia zmiana NIE zadziała (formularz dalej korzysta ze starego kodu). URL zostaje ten sam.

# Automatyzacja formularzy — Google Sheets + Apps Script

Jak to działa:

```
formularz na stronie
   → Cloudflare Pages Function (/api/diagnoza, /api/withdraw, /api/stripe-webhook): walidacja, antyspam, podpis Stripe
   → Google Apps Script (Twój „mini-backend” w Google, za darmo)
       → sprawdza pola i e-mail, pomija boty (ukryte pole „website”)
       → dopisuje wiersz w arkuszu
       → wysyła Ci mail na ODBIORCA (diagnoza: temat „Diagnoza agenta AI - [firma]”, „Odpowiedz” trafia do zgłaszającego)
       → płatności i odstąpienia: dodatkowo potwierdzenie dla klienta
```

Całość zajmuje ok. 15 minut. Potrzebujesz tylko konta Google.

---

## Krok 1. Utwórz projekt skryptu

1. Otwórz <https://script.new> (zalogowany na swoje konto Google). Utworzy się nowy projekt Apps Script.
   Na telefonie: w Chrome włącz menu **⋮ → Wersja na komputer**.
2. Kliknij „Projekt bez tytułu” na górze i nazwij go np. **„Formularze GK”**.

Arkusza **nie musisz** tworzyć — skrypt sam założy arkusz „Gerdzio Koduje — zgłoszenia” (z zakładkami „Zgłoszenia”, „Płatności” i „Odstąpienia”) przy pierwszym uruchomieniu.
Wolisz własny arkusz? Otwórz go i wejdź w **Rozszerzenia → Apps Script** — wtedy skrypt użyje tego arkusza.

## Krok 2. Wklej skrypt

1. W edytorze zaznacz i usuń wszystko w pliku `Kod.gs` (`Code.gs`).
2. Skopiuj całą zawartość pliku [`apps-script.gs`](./apps-script.gs) i wklej.
3. Sprawdź na górze stałe:
   - `ODBIORCA` — adres, na który przychodzą zgłoszenia na diagnozę (i powiadomienia o płatnościach),
   - `POTWIERDZENIE_DLA_ZGLASZAJACEGO` — `true` (domyślnie): zgłaszający dostaje mail z potwierdzeniem
     („Zgłoszenie na diagnozę agenta AI”); `false`: widzi tylko komunikat na stronie.
4. Kliknij ikonę dyskietki (**Zapisz projekt**).

## Krok 3. Ustaw sekret

Sekret to hasło, które zna tylko Twoja strona i skrypt — bez niego nikt nie dopisze nic do arkusza.

1. Wygeneruj losowy ciąg, np. w terminalu:
   ```bash
   node -e "console.log(crypto.randomUUID()+crypto.randomUUID())"
   ```
   (albo dowolny długi, losowy ciąg liter i cyfr, min. 32 znaki).
2. W edytorze Apps Script: **ikona zębatki (Ustawienia projektu)** po lewej → na dole **Właściwości skryptu** → **Dodaj właściwość skryptu**.
3. Właściwość: `SECRET`, Wartość: wygenerowany ciąg. **Zapisz właściwości skryptu**.
4. Zachowaj ten ciąg — w kroku 5 wkleisz go do Cloudflare jako `APPS_SCRIPT_SECRET`.

## Krok 4. Test w edytorze i nadanie uprawnień

1. Wróć do edytora (ikona `< >` po lewej).
2. Na pasku u góry z listy funkcji wybierz **`setup`** i kliknij **Uruchom**, potem **`testDiagnoza`** i kliknij **Uruchom**.
3. Google poprosi o autoryzację: **Sprawdź uprawnienia → wybierz konto → „Google nie zweryfikował tej aplikacji” → Zaawansowane → Przejdź do (nazwa projektu) → Zezwól**.
   To normalne — to Twój własny skrypt.
4. Sprawdź:
   - w **Dzienniku wykonania** jest `{"ok":true}` i link „Arkusz: https://docs.google.com/…” — otwórz go; w zakładce
     **Zgłoszenia** jest wiersz „Firma Testowa” (arkusz znajdziesz też na Dysku Google),
   - na `ODBIORCA` przyszedł mail „Diagnoza agenta AI - Firma Testowa”; kliknij **Odpowiedz** — w polu „Do” jest adres
     zgłaszającego (w teście: Twój własny),
   - przyszedł też drugi mail - potwierdzenie, które dostaje zgłaszający.
5. Analogicznie możesz uruchomić `testPlatnosc` (zakładka **Płatności** i mail z potwierdzeniem zakupu). Wiersze testowe potem usuń.

## Krok 5. Wdróż jako aplikację internetową

1. W prawym górnym rogu: **Wdróż → Nowe wdrożenie**.
2. Ikona zębatki przy „Wybierz typ” → **Aplikacja internetowa**.
3. Ustaw:
   - Opis: `v1`
   - **Wykonaj jako: Ja** (Twój adres)
   - **Kto ma dostęp: Każdy** ← ważne, inaczej Cloudflare dostanie stronę logowania Google
4. **Wdróż** i skopiuj **URL aplikacji internetowej** (kończy się na `/exec`).
5. Szybki test: wklej ten URL w przeglądarkę — powinieneś zobaczyć
   `{"ok":true,"info":"Gerdzio Koduje — Apps Script działa..."}`.

> „Każdy” nie znaczy, że każdy może pisać do arkusza — bez poprawnego `SECRET` skrypt odrzuca żądanie.

## Krok 6. Wklej URL i sekret do Cloudflare

W panelu Cloudflare: **Workers & Pages → Twój projekt → Settings → Variables and Secrets → Add** (środowisko **Production**):

| Nazwa | Wartość | Typ |
|---|---|---|
| `APPS_SCRIPT_URL` | URL z kroku 5 | Text |
| `APPS_SCRIPT_SECRET` | sekret z kroku 3 | **Secret** |

Zapisz i zrób ponowne wdrożenie (**Deployments → … → Retry deployment**) albo po prostu zrób kolejny push — zmienne działają od następnego wdrożenia.

## Krok 7. Test na żywo

1. Wejdź na `https://gerdziokoduje.pl/#diagnoza` (najlepiej na telefonie) → wypełnij formularz swoim drugim mailem
   (imię, firma, e-mail, ile zapytań, zgoda).
2. Pod przyciskiem pojawi się: „Dziękuję, zgłoszenie doszło. Odpowiem na piśmie, czy agent ma sens w Twojej firmie.”
3. W zakładce **Zgłoszenia** jest nowy wiersz ze statusem `nowe`, a na `ODBIORCA` mail „Diagnoza agenta AI - [firma]”.
   **Odpowiedz** w tym mailu pisze od razu do zgłaszającego.

Jeśli coś nie działa — w Cloudflare: **Workers & Pages → projekt → Functions → Real-time logs** (albo „Logs”) i wyślij formularz jeszcze raz. Najczęstsze komunikaty:

| W logach | Przyczyna |
|---|---|
| `Brak APPS_SCRIPT_URL lub APPS_SCRIPT_SECRET` | nie ustawiono zmiennych albo nie było nowego wdrożenia |
| `unauthorized` | sekret w Cloudflare ≠ `SECRET` we właściwościach skryptu |
| HTML zamiast JSON / strona logowania | w kroku 5 dostęp nie jest ustawiony na „Każdy” |
| `server_error` | błąd w skrypcie — zobacz Apps Script → **Wykonania** |
| `invalid` | pole nie przeszło sprawdzenia w skrypcie (np. lista „ile zapytań” różni się od `VOLUMES`) |

---

## Płatności za agenta przez Stripe

Jak to działa: po diagnozie wysyłasz klientowi link do strony zamówienia `/zamow/pilotaz/` (albo `/zamow/wdrozenie/`, `/zamow/opieka/`) →
klient wpisuje nazwę firmy, akceptuje regulamin → **„Przejdź do płatności”** → `/api/checkout` tworzy płatność Stripe z ceną z
`src/data/cennik.ts` → klient płaci w Stripe → wraca na `/zamow/dziekuje/` → Stripe powiadamia stronę
(webhook `/api/stripe-webhook`, podpis sprawdzany) → Apps Script dopisuje wiersz w **Płatnościach** → klient dostaje mail
**„Potwierdzenie zakupu”** (usługa, kwota, co dalej), Ty - powiadomienie o wpłacie. Ta sama płatność nie zapisze się dwa razy.

Pilotaż i wdrożenie: płatność jednorazowa, 100% z góry. Opieka: subskrypcja miesięczna (Stripe sam pobiera co miesiąc).
Na stronie płatności działają kody rabatowe - tak zaliczasz pilotaż na poczet wdrożenia (kod tworzysz w Stripe, punkt 6).

### Konfiguracja

1. **Konto Stripe** aktywne w trybie Live (dane, dokument, konto bankowe do wypłat).
2. **Metody płatności:** Ustawienia → Metody płatności → włącz Karty, BLIK i Przelewy24 (subskrypcja opieki działa z kartą).
3. **Klucz API:** Programiści → Klucze API → *Utwórz klucz ograniczony* → nazwa `gerdziokoduje` →
   uprawnienie **Checkout Sessions: Zapis** (reszta „Brak”) → skopiuj `rk_live_…`.
4. **Webhook:** Programiści → Webhooki → *Dodaj endpoint*:
   - URL: `https://gerdziokoduje.pl/api/stripe-webhook`,
   - zdarzenia: `checkout.session.completed` i `checkout.session.async_payment_succeeded`,
   - skopiuj **Sekret podpisu** `whsec_…`.
5. **Cloudflare:** projekt → Settings → Variables and Secrets → dodaj jako **Secret** `STRIPE_SECRET_KEY` (punkt 3)
   i `STRIPE_WEBHOOK_SECRET` (punkt 4) → **Retry deployment**.
   Sprawdzenie: `https://gerdziokoduje.pl/api/stripe-webhook` w przeglądarce - powinno być „ustawiony ✓”.
   Bez klucza strona zamówienia pokazuje: „Płatności online nie są jeszcze włączone - napisz do mnie”.
6. **Pilotaż zaliczany na wdrożenie:** Katalog produktów → Kupony → nowy kupon „Pilotaż” na kwotę 499 zł (albo 799 zł),
   jednorazowy → dodaj **kod promocyjny** dla klienta i wyślij mu go. Wpisze go na stronie płatności za wdrożenie.
7. **Ceny i wolne miejsca** zmieniasz w `src/data/cennik.ts` - strona i płatność biorą je z jednego miejsca.
8. **Test:** na chwilę ustaw w `cennik.ts` cenę pilotażu 2 zł (albo zrób kod rabatowy), zapłać przez stronę,
   sprawdź wiersz w **Płatnościach** i 2 maile, potem zwróć płatność w Stripe (Płatności → Zwrot) i usuń wiersz testowy.

Kolejne miesiące opieki pobiera Stripe sam; potwierdzenia tych płatności wysyła Stripe (Ustawienia → E-maile do klientów →
włącz „Udane płatności”). Arkusz zapisuje pierwszą płatność opieki.

Prowizje sprawdzisz na <https://stripe.com/pl/pricing>. Wpływy ze Stripe liczą się do limitu przychodu działalności
nierejestrowanej i trzeba je wpisać do ewidencji sprzedaży.

## Zmiana skryptu później

Po każdej zmianie kodu w Apps Script: **Wdróż → Zarządzaj wdrożeniami → ołówek (Edytuj) → Wersja: Nowa wersja → Wdróż**.
Dzięki temu **URL zostaje ten sam** i nie musisz nic zmieniać w Cloudflare. („Nowe wdrożenie” dałoby nowy URL.)

## Limity (darmowe konto Google)

- ok. **100 maili dziennie** wysyłanych przez `MailApp` (zgłoszenie na diagnozę = 2 maile, płatność = 2). Gdy limit się wyczerpie, wiersz w arkuszu i tak się zapisze.
- Statusy diagnoz (`nowe` → np. `analiza wysłana`, `pilotaż`, `zamknięte`) zmieniasz ręcznie w arkuszu.
