/**
 * Ruch przy przewijaniu — zasada „jeden spokojny ruch na blok” (CLAUDE.md → Anti-AI-Slop):
 *  - nagłówki sekcji (h2[data-head]) odsłaniane maską od dołu,
 *  - bloki treści (lista pakietów, przykłady, tabela, FAQ, formularz) pojawiają się jako całość,
 *  - bez wjazdu każdego elementu osobno i bez ruchu na boki.
 * Przeglądarki z animation-timeline: ruch powiązany z przewijaniem (CSS, global.css → data-scrub),
 * pozostałe: jednorazowe pojawienie (IntersectionObserver → data-reveal). prefers-reduced-motion: bez ruchu.
 */
const HEADS = 'main [data-head]';
const BLOCKS = [
  'main .plans',
  'main .rot-grid',
  'main .compare-wrap',
  'main .about',
  'main .faq',
  'main .plans-list',
  'main .offer-note',
  'main [data-reveal-auto]',
].join(',');

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const scrub = !reduce && CSS.supports?.('animation-timeline: view()');

if (scrub) {
  document.querySelectorAll<HTMLElement>(HEADS).forEach((el) => el.setAttribute('data-scrub', 'mask'));
  document.querySelectorAll<HTMLElement>(BLOCKS).forEach((el) => el.setAttribute('data-scrub', 'up'));
} else if (!reduce && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );
  const vh = window.innerHeight;
  document.querySelectorAll<HTMLElement>(`${HEADS},${BLOCKS}`).forEach((el) => {
    if (el.getBoundingClientRect().top < vh * 0.92) return; // już na ekranie — bez animacji
    el.setAttribute('data-reveal', '');
    io.observe(el);
  });
}

export {};
