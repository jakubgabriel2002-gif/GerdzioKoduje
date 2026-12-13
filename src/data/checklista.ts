/**
 * Darmowy materiał dla osób z listy oczekujących (Nauka):
 * „Checklista budowania z AI: od pomysłu do działającego projektu”.
 * Strona: /nauka/checklista (noindex), PDF: public/nauka/checklista-budowania-z-ai.pdf
 * Po zmianie treści wygeneruj PDF od nowa: npm run build && npm run checklista
 * Zasady: bez numerowania punktów, bez długich myślników, krótko i praktycznie.
 */
export const checklistTitle = 'Checklista budowania z AI';
export const checklistSubtitle = 'Od pomysłu do działającego projektu';
export const checklistPdf = '/nauka/checklista-budowania-z-ai.pdf';
export const checklistUrl = '/nauka/checklista/';

export const checklist: { title: string; lead: string; items: string[] }[] = [
  {
    title: 'Wybór pomysłu',
    lead: 'Mały problem, który dobrze znasz, jest lepszy niż wielki pomysł na wszystko.',
    items: [
      'Problem z Twojego życia albo pracy, który wraca co tydzień.',
      'Jedno zdanie: dla kogo, jaki problem, co zrobi projekt.',
      'Pierwsza wersja ma jedną główną funkcję. Resztę zapisz na później.',
      'Rodzaj projektu dopasowany do problemu: aplikacja webowa, mobilna, desktopowa, automatyzacja albo agent AI. Na start wybierz najprostszy, który działa.',
      'Sprawdź, jak ludzie radzą sobie z tym dziś i czego im brakuje.',
    ],
  },
  {
    title: 'Brief przed promptem',
    lead: 'AI zgaduje mniej, gdy wie, co budujesz. Pół strony tekstu wystarczy.',
    items: [
      'Cel i użytkownik: kto będzie z tego korzystał i po co.',
      'Funkcje pierwszej wersji (3 do 5) i lista tego, czego na razie NIE robisz.',
      'Dane: co zapisujesz, gdzie i kto ma do nich dostęp.',
      'Szkic ekranów albo kroków. Kartka i długopis wystarczą.',
      'Ograniczenia: urządzenie, budżet, narzędzia, z których musisz skorzystać.',
      'Definicja „gotowe”: po czym poznasz, że pierwsza wersja działa.',
    ],
  },
  {
    title: 'Praca z AI krok po kroku',
    lead: 'Małe kroki, każdy sprawdzony. Tak nie gubisz się w kodzie.',
    items: [
      'Na start wklej brief. Potem proś o jedną rzecz naraz.',
      'Po każdym kroku uruchom projekt i sprawdź, czy działa, zanim pójdziesz dalej.',
      'Przy błędzie wklejaj cały komunikat i opisz, co zrobiłeś tuż przed nim.',
      'Proś o wyjaśnienie fragmentów, których nie rozumiesz. Masz wiedzieć, co powstaje.',
      'Zapisuj działające wersje (np. commit w Git) przed każdą większą zmianą.',
      'Gdy AI kręci się w kółko: wróć do ostatniej działającej wersji i opisz problem od nowa.',
    ],
  },
  {
    title: 'Testowanie',
    lead: 'Sprawdź projekt tak, jak użyje go ktoś, kto go nie zna.',
    items: [
      'Przejdź główną ścieżkę od początku do końca, na telefonie i na komputerze.',
      'Złe dane: puste pola, bardzo długi tekst, błędny e-mail, brak internetu.',
      'Daj projekt jednej osobie i patrz bez podpowiadania, gdzie się zatrzymuje.',
      'Zapisuj błędy na jednej liście i poprawiaj je po kolei.',
    ],
  },
  {
    title: 'Publikacja',
    lead: 'Projekt istnieje naprawdę dopiero wtedy, gdy ktoś inny może go otworzyć.',
    items: [
      'Miejsce publikacji dopasowane do projektu: hosting dla aplikacji webowej, testy w sklepie dla mobilnej, instalator dla desktopowej, harmonogram dla automatyzacji.',
      'Własny link albo domena i połączenie przez HTTPS.',
      'Po publikacji sprawdź wszystko jeszcze raz na prawdziwym adresie, nie tylko u siebie.',
      'Krótka instrukcja dla użytkownika: co to jest i jak zacząć.',
    ],
  },
  {
    title: 'Bezpieczeństwo i kopie zapasowe',
    lead: 'Kilka nawyków, które oszczędzą Ci najgorszych niespodzianek.',
    items: [
      'Klucze API i hasła nigdy w kodzie ani w publicznym repozytorium. Trzymaj je w sekretach lub zmiennych środowiskowych.',
      'Ustaw limity kosztów i powiadomienia w usługach AI i hostingu.',
      'Agent AI dostaje tylko te uprawnienia, których potrzebuje. Ważne akcje, np. mail do klienta, zostawia jako szkic do Twojej akceptacji.',
      'Zbieraj tylko te dane osobowe, których naprawdę potrzebujesz, i napisz, co z nimi robisz.',
      'Kod w repozytorium, dane z kopią zapasową. Raz sprawdź, czy kopię da się przywrócić.',
    ],
  },
  {
    title: 'Następny krok',
    lead: 'Pierwszy projekt to początek. Każdy kolejny idzie szybciej.',
    items: [
      'Pokaż projekt kilku osobom i zapisz, co mówią.',
      'Wybierz jedną poprawkę, która daje najwięcej, i zrób tylko ją.',
      'Następny projekt zaplanuj o jeden krok trudniejszy niż poprzedni.',
      'Jesteś na liście oczekujących: dam Ci znać, gdy ruszą materiały, kurs i mentoring.',
    ],
  },
];
