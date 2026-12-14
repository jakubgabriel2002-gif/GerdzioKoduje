/**
 * Gerdzio Koduje - obsługa formularzy i płatności (Google Apps Script)
 *
 * Odbiera dane z funkcji Cloudflare na gerdziokoduje.pl, zapisuje je w arkuszu Google i wysyła maile:
 *  - diagnoza agenta AI (formularz na /agent)   → zakładka „Diagnozy”,
 *  - płatność Stripe za agenta (webhook)        → zakładka „Płatności” + potwierdzenie zakupu dla klienta,
 *  - odstąpienie od umowy (przycisk w stopce)   → zakładka „Odstąpienia”.
 *
 * Arkusz „Gerdzio Koduje - zgłoszenia” tworzy się SAM przy pierwszym uruchomieniu.
 * Po wklejeniu tej wersji uruchom RAZ funkcję `setup`.
 */

// ===== USTAWIENIA =====
/** Tu przychodzą powiadomienia o nowych zgłoszeniach i płatnościach. */
const OWNER_EMAIL = 'jakub.gabriel2002@gmail.com';
/** Podpis w mailach do klientów. */
const SIGNATURE = 'Gerdzio Koduje';
/**
 * Adres strony (linki w mailach). Domyślnie https://gerdziokoduje.pl.
 * Inny adres możesz ustawić we Właściwościach skryptu (SITE_URL).
 */
const SITE_URL = 'https://gerdziokoduje.pl';
const TZ = 'Europe/Warsaw';
/**
 * Wspólny sekret. Najlepiej NIE wpisuj go tutaj, tylko w:
 * Ustawienia projektu (ikona zębatki) → Właściwości skryptu → SECRET.
 * Musi być identyczny jak APPS_SCRIPT_SECRET w Cloudflare.
 */
const SECRET_FALLBACK = '';

const SPREADSHEET_NAME = 'Gerdzio Koduje - zgłoszenia';
const SHEET_DIAGNOZY = 'Diagnozy';
const SHEET_PLATNOSCI = 'Płatności';
const SHEET_WITHDRAWALS = 'Odstąpienia';
const HEADERS = {
  [SHEET_DIAGNOZY]: ['data', 'firma', 'branża i miasto', 'e-mail', 'odpowiedzi', 'status'],
  [SHEET_PLATNOSCI]: ['data', 'usługa', 'kwota (zł)', 'e-mail', 'imię / firma', 'ID sesji Stripe', 'ID płatności', 'status'],
  [SHEET_WITHDRAWALS]: ['data', 'imię i nazwisko', 'e-mail', 'numer zamówienia', 'data zawarcia umowy', 'dodatkowe informacje', 'status'],
};

/**
 * Usługi agenta AI. Klucz = metadata „usluga” ustawiona w Stripe (np. w Payment Link: pilotaz, wdrozenie, opieka).
 * `next` = co dalej, w mailu z potwierdzeniem zakupu.
 */
const SERVICES = {
  pilotaz: {
    name: 'Pilotaż agenta AI (3-5 dni)',
    next: [
      'W ciągu 24 h w dni robocze napiszę, jak przesłać co najmniej 20 zanonimizowanych zapytań (bez imion, nazwisk, telefonów i adresów).',
      'Przez 3-5 dni przygotowuję szkice na moim ustawieniu. Nie musisz zakładać konta.',
      'Raport wyślę mailem. Jeśli przydatnych szkiców będzie mniej niż 70%, zwracam całą kwotę w ciągu 14 dni.',
    ],
  },
  wdrozenie: {
    name: 'Wdrożenie agenta AI',
    next: [
      'W ciągu 24 h w dni robocze potwierdzę mailem zakres wdrożenia.',
      'Zakładamy Twoje konto Muse i ustawiam agenta: baza wiedzy o firmie, szablony szkiców, wyłączone trenowanie na rozmowach.',
      'Dostajesz szkolenie i pisemną instrukcję.',
    ],
  },
  opieka: {
    name: 'Opieka nad agentem AI (miesięcznie)',
    next: [
      'Opieka obejmuje 1 godzinę pracy w miesiącu: zmiany w bazie wiedzy i szablonach oraz pomoc, gdy coś nie działa.',
      'Zmiany zgłaszasz, odpisując na tego maila.',
      'Wypowiedzenie: mail, ze skutkiem na koniec bieżącego miesiąca.',
    ],
  },
};

// ===== WEJŚCIE =====
function doPost(e) {
  let body;
  try {
    body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return json_({ ok: false, error: 'bad_json' });
  }

  const secret = PropertiesService.getScriptProperties().getProperty('SECRET') || SECRET_FALLBACK;
  if (!secret || body.secret !== secret) {
    return json_({ ok: false, error: 'unauthorized' });
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (body.type === 'diagnoza' || body.type === 'lead') {
      handleDiagnoza_(body);
    } else if (body.type === 'payment') {
      handlePayment_(body);
    } else if (body.type === 'withdrawal') {
      handleWithdrawal_(body);
    } else {
      return json_({ ok: false, error: 'unknown_type' });
    }
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server_error' });
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true });
}

/** Wejście z przeglądarki - pozwala sprawdzić, że wdrożenie żyje. */
function doGet() {
  return json_({ ok: true, info: 'Gerdzio Koduje - Apps Script działa. Formularze wysyłają POST.' });
}

// ===== DIAGNOZA AGENTA AI (formularz na /agent) =====
function handleDiagnoza_(d) {
  sheet_(SHEET_DIAGNOZY).appendRow([
    new Date(), safe_(d.company), safe_(d.industry), safe_(d.email), safe_(d.message), 'nowe',
  ]);

  const firstLine = 'Diagnoza jest pisemna: w ciągu 24 h w dni robocze odeślę Ci krótką analizę i napiszę wprost, czy pilotaż ma u Ciebie sens. Jeśli czegoś mi zabraknie, dopytam mailem albo na czacie.';
  const note = 'Nie wysyłaj mi teraz prawdziwych wiadomości od klientów. Do próbki i pilotażu wystarczą zapytania bez imion, nazwisk, telefonów i adresów.';
  sendSafe_({
    to: d.email,
    replyTo: OWNER_EMAIL,
    name: SIGNATURE,
    subject: 'Dzięki za zgłoszenie na diagnozę - ' + SIGNATURE,
    body: 'Dziękuję za zgłoszenie! ' + firstLine + '\n\n' + note + '\n\n' + signatureText_(),
    htmlBody: emailHtml_('Dziękuję za zgłoszenie!',
      p_(esc_(firstLine)) + p_(esc_(note)) +
      rows_([['Firma', d.company], ['Branża i miasto', d.industry]]) +
      p_('Pozdrawiam,<br>Jakub - ' + esc_(SIGNATURE))),
  });

  const rows = [['Firma', d.company], ['Branża i miasto', d.industry], ['E-mail', d.email], ['Odpowiedzi', d.message]];
  sendSafe_({
    to: OWNER_EMAIL,
    replyTo: d.email,
    name: 'Formularz ' + SIGNATURE,
    subject: 'Diagnoza: ' + (d.company || '?'),
    body: plainRows_(rows) + '\n\nArkusz: ' + spreadsheet_().getUrl(),
    htmlBody: emailHtml_('Diagnoza: ' + esc_(d.company || '?'), rows_(rows) + button_('Otwórz arkusz', spreadsheet_().getUrl())),
  });
}

// ===== PŁATNOŚĆ STRIPE (webhook /api/stripe-webhook) =====
/**
 * Stripe → Cloudflare (sprawdzony podpis) → tutaj. Zapis w „Płatnościach” i potwierdzenie zakupu dla klienta.
 * Ta sama sesja Stripe zapisuje się tylko raz (Stripe może wysłać powiadomienie ponownie).
 */
function handlePayment_(d) {
  const sh = sheet_(SHEET_PLATNOSCI);
  const sessionId = String(d.sessionId || '');
  if (sessionId && sh.getLastRow() > 1) {
    const ids = sh.getRange(2, 6, sh.getLastRow() - 1, 1).getValues().map(function (r) { return String(r[0]); });
    if (ids.indexOf(sessionId) !== -1) return;
  }

  const key = serviceKey_(d);
  const service = SERVICES[key];
  const serviceName = service ? service.name : (d.product || 'Usługa agenta AI');
  const amount = parseAmount_(d.amount);
  const who = [d.name, d.company].filter(function (x) { return x && String(x).trim(); }).join(' / ');
  const when = Utilities.formatDate(new Date(), TZ, 'dd.MM.yyyy HH:mm');
  sh.appendRow([new Date(), safe_(serviceName), amount, safe_(d.email), safe_(who), safe_(sessionId), safe_(d.paymentId), 'opłacone']);

  const rows = [['Usługa', serviceName], ['Kwota', fmtMoney_(amount)], ['Data', when], ['Numer płatności', d.paymentId || sessionId]];
  const next = service ? service.next : ['W ciągu 24 h w dni robocze odezwę się mailem w sprawie dalszych kroków.'];
  const terms = siteUrl_() + '/regulamin';
  if (d.email) {
    sendSafe_({
      to: d.email,
      replyTo: OWNER_EMAIL,
      name: SIGNATURE,
      subject: 'Potwierdzenie zakupu: ' + serviceName + ' - ' + SIGNATURE,
      body:
        'Dzień dobry,\n\ndziękuję - płatność dotarła. To jest potwierdzenie zakupu.\n\n' + plainRows_(rows) +
        '\n\nCo dalej:\n' + next.map(function (t, i) { return (i + 1) + '. ' + t; }).join('\n') +
        '\n\nAgent przygotowuje szkice, a Ty je zatwierdzasz. Nic nie wychodzi samo.\n' +
        'Nie jestem płatnikiem VAT (działalność nierejestrowana), kwota jest końcowa. Regulamin: ' + terms + '\n\n' + signatureText_(),
      htmlBody: emailHtml_('Potwierdzenie zakupu',
        p_('Dzień dobry,') +
        p_('dziękuję - płatność dotarła. To jest potwierdzenie zakupu.') +
        rows_(rows) +
        h2_('Co dalej?') + steps_(next.map(esc_)) +
        p_('Agent przygotowuje szkice, a Ty je zatwierdzasz. Nic nie wychodzi samo.') +
        p_('Nie jestem płatnikiem VAT (działalność nierejestrowana), kwota jest końcowa. <a href="' + esc_(terms) + '" style="color:#15803d">Regulamin</a>.')),
    });
  }

  sendSafe_({
    to: OWNER_EMAIL,
    replyTo: d.email || OWNER_EMAIL,
    name: 'Płatności ' + SIGNATURE,
    subject: 'Wpłata ' + fmtMoney_(amount) + ': ' + serviceName + (who ? ' - ' + who : ''),
    body: plainRows_(rows.concat([['E-mail', d.email || '-'], ['Kto', who || '-']])) + '\n\nArkusz: ' + spreadsheet_().getUrl(),
  });
}

/** Którą usługę opłacono: metadata „usluga” ze Stripe, a bez niej - po trybie i kwocie. */
function serviceKey_(d) {
  const k = String(d.service || '').toLowerCase().replace('ż', 'z');
  if (SERVICES[k]) return k;
  if (d.mode === 'subscription') return 'opieka';
  const zl = parseAmount_(d.amount);
  if (zl === 799 || zl === 499) return 'pilotaz';
  if (zl === 1999 || zl === 3499) return 'wdrozenie';
  return '';
}

// ===== ODSTĄPIENIE OD UMOWY (przycisk „Odstąp od umowy”) =====
function handleWithdrawal_(d) {
  const when = Utilities.formatDate(new Date(), TZ, 'dd.MM.yyyy HH:mm');
  sheet_(SHEET_WITHDRAWALS).appendRow([
    new Date(), safe_(d.name), safe_(d.email), safe_(d.ref), safe_(d.contractDate), safe_(d.message), 'nowe',
  ]);
  const rows = [
    ['Imię i nazwisko', d.name], ['E-mail', d.email], ['Numer zamówienia', d.ref || '-'],
    ['Data zawarcia umowy', d.contractDate || '-'], ['Dodatkowe informacje', d.message || '-'], ['Data i godzina złożenia', when],
  ];

  // potwierdzenie dla klienta (trwały nośnik)
  sendSafe_({
    to: d.email,
    replyTo: OWNER_EMAIL,
    name: SIGNATURE,
    subject: 'Potwierdzenie odstąpienia od umowy - ' + SIGNATURE,
    body:
      'Dzień dobry,\n\npotwierdzam otrzymanie oświadczenia o odstąpieniu od umowy, złożonego ' + when + '.\n\n' +
      plainRows_(rows) + '\n\nZwrot płatności (jeśli należny) nastąpi w ciągu 14 dni, tą samą metodą, którą zapłacono.\n\n' + signatureText_(),
    htmlBody: emailHtml_('Potwierdzenie odstąpienia od umowy',
      p_('Dzień dobry,') +
      p_('potwierdzam otrzymanie oświadczenia o odstąpieniu od umowy, złożonego <b>' + esc_(when) + '</b>.') +
      rows_(rows) +
      p_('Zwrot płatności (jeśli należny) nastąpi w ciągu 14 dni, tą samą metodą, którą zapłacono.')),
  });

  sendSafe_({
    to: OWNER_EMAIL,
    replyTo: d.email,
    name: 'Formularz ' + SIGNATURE,
    subject: 'ODSTĄPIENIE od umowy: ' + (d.name || '?') + (d.ref ? ' (' + d.ref + ')' : ''),
    body: plainRows_(rows) + '\n\nArkusz: ' + spreadsheet_().getUrl(),
  });
}

// ===== JEDNORAZOWA KONFIGURACJA =====
/**
 * Uruchom RAZ po wklejeniu skryptu: tworzy zakładki i usuwa stary wyzwalacz wysyłki wycen.
 * Stare zakładki („Leady”, „Wyceny”, „Lista oczekujących”) zostają jako archiwum - możesz je usunąć ręcznie.
 */
function setup() {
  const ss = spreadsheet_();
  [SHEET_DIAGNOZY, SHEET_PLATNOSCI, SHEET_WITHDRAWALS].forEach(sheet_);
  const pay = sheet_(SHEET_PLATNOSCI);
  pay.getRange(2, 3, Math.max(1, pay.getMaxRows() - 1)).setNumberFormat('#,##0.00 "zł"');
  sheet_(SHEET_DIAGNOZY).setColumnWidth(5, 420);
  ScriptApp.getProjectTriggers()
    .filter(function (t) { return t.getHandlerFunction() === 'onQuoteEdit'; })
    .forEach(function (t) { ScriptApp.deleteTrigger(t); });
  console.log('Gotowe. Arkusz: ' + ss.getUrl());
}

// ===== POMOCNICZE: ARKUSZ =====
/**
 * Arkusz ze zgłoszeniami: ten, do którego przypięty jest skrypt, a jeśli skrypt
 * jest samodzielny - arkusz utworzony automatycznie (jego ID zapisuje się we właściwościach).
 */
function spreadsheet_() {
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('SHEET_ID');
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (err) { /* arkusz usunięty - utwórz nowy */ }
  }
  const ss = SpreadsheetApp.create(SPREADSHEET_NAME);
  props.setProperty('SHEET_ID', ss.getId());
  console.log('Utworzono arkusz: ' + ss.getUrl());
  return ss;
}

function sheet_(name) {
  const ss = spreadsheet_();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(HEADERS[name]);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS[name].length).setFontWeight('bold');
  } else if (sh.getLastColumn() < HEADERS[name].length) {
    // nowa wersja skryptu dodała kolumny - dopisz brakujące nagłówki na końcu
    const from = sh.getLastColumn() + 1;
    const missing = HEADERS[name].slice(from - 1);
    sh.getRange(1, from, 1, missing.length).setValues([missing]).setFontWeight('bold');
  }
  return sh;
}

function siteUrl_() {
  const fromProps = PropertiesService.getScriptProperties().getProperty('SITE_URL');
  return String(fromProps || SITE_URL).replace(/\/+$/, '');
}

/** Chroni przed wstrzyknięciem formuł do arkusza (=, +, -, @ na początku). */
function safe_(v) {
  const s = String(v == null ? '' : v);
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

// ===== POMOCNICZE: FORMATY =====
function parseAmount_(v) {
  if (typeof v === 'number') return v > 0 ? v : 0;
  const n = Number(String(v || '').replace(/[^\d,.-]/g, '').replace(/\s/g, '').replace(',', '.'));
  return isFinite(n) && n > 0 ? n : 0;
}

function fmtMoney_(n) {
  const fixed = (Math.round(n * 100) / 100).toFixed(2);
  const parts = fixed.split('.');
  const int = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return (parts[1] === '00' ? int : int + ',' + parts[1]) + ' zł';
}

function fmtDate_(d) {
  return Utilities.formatDate(new Date(d), TZ, 'dd.MM.yyyy');
}

// ===== POMOCNICZE: MAILE =====
function esc_(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function p_(html) {
  return '<p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#1b1b1b">' + html + '</p>';
}

function h2_(text) {
  return '<h2 style="margin:22px 0 10px;font-size:16px;color:#0b0b0c">' + text + '</h2>';
}

function rows_(pairs) {
  return '<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin:0 0 16px;border-collapse:collapse;font-size:14px">' +
    pairs.map(function (r) {
      return '<tr><td style="padding:8px 10px 8px 0;border-bottom:1px solid #ececec;color:#666;vertical-align:top;width:38%">' + esc_(r[0]) +
        '</td><td style="padding:8px 0;border-bottom:1px solid #ececec;color:#1b1b1b;vertical-align:top">' + esc_(r[1]).replace(/\n/g, '<br>') + '</td></tr>';
    }).join('') + '</table>';
}

function steps_(items) {
  return '<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 16px">' +
    items.map(function (t, i) {
      return '<tr><td style="vertical-align:top;padding:4px 12px 8px 0"><div style="width:24px;height:24px;border-radius:12px;background:#15803d;color:#fff;font-size:13px;font-weight:bold;text-align:center;line-height:24px">' + (i + 1) +
        '</div></td><td style="vertical-align:top;padding:6px 0 8px;font-size:15px;line-height:1.5;color:#1b1b1b">' + t + '</td></tr>';
    }).join('') + '</table>';
}

function button_(label, url) {
  return '<p style="margin:20px 0 6px"><a href="' + esc_(url) + '" style="display:inline-block;padding:12px 20px;background:#15803d;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:bold;font-size:14px">' + esc_(label) + '</a></p>';
}

function plainRows_(pairs) {
  return pairs.map(function (r) { return r[0] + ': ' + (r[1] == null ? '' : r[1]); }).join('\n');
}

function signatureText_() {
  return 'Pozdrawiam,\nJakub\n' + SIGNATURE + '\n' + siteUrl_();
}

/** Szablon maila w stylu marki (jasne tło, zielony akcent #15803D). */
function emailHtml_(title, bodyHtml) {
  return '<!doctype html><html lang="pl"><body style="margin:0;padding:24px 12px;background:#f4f4f1;font-family:Arial,Helvetica,sans-serif">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:12px;overflow:hidden">' +
    '<tr><td style="background:#0b0b0c;padding:18px 24px;font-family:\'Courier New\',monospace;font-size:18px;font-weight:bold;color:#f5f5f2">' +
    '<span style="color:#22e07a">&lt;/</span>G<span style="color:#22e07a">&gt;</span>&nbsp;&nbsp;gerdzio<span style="color:#22e07a">koduje</span></td></tr>' +
    '<tr><td style="padding:28px 24px 6px"><h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;color:#0b0b0c">' + title + '</h1>' + bodyHtml + '</td></tr>' +
    '<tr><td style="padding:14px 24px 24px;border-top:1px solid #ececec;font-size:13px;line-height:1.6;color:#666">Jakub · ' + SIGNATURE +
    '<br><a href="' + siteUrl_() + '" style="color:#15803d">' + siteUrl_().replace(/^https?:\/\//, '') + '</a></td></tr>' +
    '</table></td></tr></table></body></html>';
}

/** Wysyłka maila, której błąd (np. limit dzienny) nie blokuje zapisu w arkuszu. */
function sendSafe_(opts) {
  try {
    MailApp.sendEmail(opts);
  } catch (err) {
    console.error('Nie wysłano maila do ' + opts.to + ': ' + err);
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// ===== TESTY Z EDYTORA =====
/** Wybierz funkcję z listy na górze i kliknij „Uruchom”. Maile przyjdą na OWNER_EMAIL. */
function testDiagnoza() {
  runTest_({
    type: 'diagnoza', company: 'Firma Testowa', industry: 'warsztat, Lubawa', email: OWNER_EMAIL,
    message: 'Zapytania tygodniowo: 15-30, głównie: Instagram.\nPowtarzające się pytania: cena, wolny termin',
  });
}

function testPlatnosc() {
  runTest_({
    type: 'payment', service: 'pilotaz', amount: '499', email: OWNER_EMAIL, name: 'Test', company: 'Firma Testowa',
    sessionId: 'test_' + Date.now(), paymentId: 'pi_test', mode: 'payment',
  });
}

function runTest_(data) {
  const secret = PropertiesService.getScriptProperties().getProperty('SECRET') || SECRET_FALLBACK;
  if (!secret) {
    console.log('Najpierw ustaw SECRET: zębatka (Ustawienia projektu) → Właściwości skryptu.');
    return;
  }
  data.secret = secret;
  const res = doPost({ postData: { contents: JSON.stringify(data) } });
  console.log(res.getContent());
  console.log('Arkusz: ' + spreadsheet_().getUrl());
}
