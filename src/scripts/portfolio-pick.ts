/**
 * Losowanie kafelków portfolio — czysta logika (bez DOM), żeby dało się ją przetestować.
 *
 * Zasady (osobno dla każdej kategorii: Wizytówka / Strona firmowa):
 *  1. Realizacje dla klientów mają pierwszeństwo — każda zajmuje miejsce jednej makiety
 *     (najpierw makiety z tej samej branży, bo branże na liście się nie powtarzają).
 *  2. Na liście jest najwyżej `limit` pozycji i każda branża tylko raz (wyjątek: kilka realizacji z jednej
 *     branży, gdy brakuje innych — wtedy nigdy nie stoją obok siebie).
 *  3. Kolejność jest losowa, ale dwie sąsiednie pozycje nigdy nie są z tej samej branży.
 *  4. Pierwsza pozycja nie jest z tej samej branży co pierwsza przy poprzedniej wizycie
 *     ani co pierwsza w drugiej kategorii (`avoidFirst`).
 */
export type PickItem = { id: string; industry: string; real: boolean };

type Rand = () => number;

export const industryKey = (s: string) => s.trim().toLowerCase();

function shuffle<T>(arr: T[], rand: Rand): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Wybór pozycji: realizacje najpierw, potem makiety; unikalne branże, a dopiero gdy ich brakuje — powtórki. */
function select(items: PickItem[], limit: number, rand: Rand): PickItem[] {
  const ordered = [...shuffle(items.filter((i) => i.real), rand), ...shuffle(items.filter((i) => !i.real), rand)];
  const out: PickItem[] = [];
  const seen = new Set<string>();
  for (const it of ordered) {
    if (out.length >= limit) break;
    const k = industryKey(it.industry);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(it);
  }
  // za mało różnych branż → dobieramy kolejne REALIZACJE (kolejność pilnuje, żeby nie stały obok siebie).
  // Makieta nigdy nie dubluje branży, która już jest — realizacja zawsze ją zastępuje.
  for (const it of ordered) {
    if (out.length >= limit) break;
    if (it.real && !out.includes(it)) out.push(it);
  }
  return out;
}

/** Losowa kolejność bez dwóch tych samych branż obok siebie i bez zakazanej branży na początku. */
function arrange(list: PickItem[], avoidFirst: Set<string>, rand: Rand): PickItem[] {
  const ok = (a: PickItem[]) =>
    a.every((it, i) => i === 0 || industryKey(it.industry) !== industryKey(a[i - 1].industry)) &&
    (a.length === 0 || !avoidFirst.has(industryKey(a[0].industry)));
  for (let tries = 0; tries < 200; tries++) {
    const a = shuffle(list, rand);
    if (ok(a)) return a;
  }
  // awaryjnie (np. wszystkie z jednej branży): zachłannie, z najmniejszą liczbą sąsiednich powtórek
  const pool = shuffle(list, rand);
  const out: PickItem[] = [];
  while (pool.length) {
    const prev = out.length ? industryKey(out[out.length - 1].industry) : null;
    let i = pool.findIndex((p) => {
      const k = industryKey(p.industry);
      return k !== prev && (out.length > 0 || !avoidFirst.has(k));
    });
    if (i < 0) i = pool.findIndex((p) => industryKey(p.industry) !== prev);
    if (i < 0) i = 0;
    out.push(pool.splice(i, 1)[0]);
  }
  return out;
}

export function pickPortfolio(items: PickItem[], limit: number, avoidFirst: string[] = [], rand: Rand = Math.random): PickItem[] {
  const avoid = new Set(avoidFirst.filter(Boolean).map(industryKey));
  // gdy wszystkie dostępne branże są „zakazane” na początku, odpuszczamy ten warunek
  const chosen = select(items, Math.max(1, limit), rand);
  const allAvoided = chosen.every((c) => avoid.has(industryKey(c.industry)));
  return arrange(chosen, allAvoided ? new Set() : avoid, rand);
}
