/**
 * Ceny usług agenta AI - jedno źródło dla strony (src/config.ts) i płatności (functions/api/checkout.ts).
 * `startowa` = cena dla pierwszych `miejscaStartowe` firm (stała dla nich przez cały czas umowy), `standard` = cena potem.
 * Gdy zajmiesz miejsce, zmniejsz `wolneMiejsca`; przy 0 strona i płatność biorą cenę standardową.
 */
export const miejscaStartowe = 3;
export const wolneMiejsca = 3;

export type UslugaPlatna = 'pilotaz' | 'wdrozenie' | 'opieka';

export const uslugi: Record<UslugaPlatna, { nazwa: string; startowa: number; standard: number; miesiecznie?: boolean }> = {
  pilotaz: { nazwa: 'Pilotaż agenta AI (3-5 dni)', startowa: 499, standard: 799 },
  wdrozenie: { nazwa: 'Wdrożenie agenta AI', startowa: 1999, standard: 3499 },
  opieka: { nazwa: 'Opieka nad agentem AI', startowa: 399, standard: 499, miesiecznie: true },
};

/** Cena do zapłaty teraz (w zł). */
export const cenaTeraz = (u: UslugaPlatna) => (wolneMiejsca > 0 ? uslugi[u].startowa : uslugi[u].standard);
