// @ts-check
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';
import sitemap from '@astrojs/sitemap';

// Klucz publiczny Turnstile czytamy przy buildzie z TURNSTILE_SITE_KEY
// (z pliku .env lokalnie albo ze zmiennych środowiskowych Cloudflare Pages).
const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');
const turnstileSiteKey = env.TURNSTILE_SITE_KEY ?? env.PUBLIC_TURNSTILE_SITE_KEY ?? '';

export default defineConfig({
  site: 'https://gerdziokoduje.pl',
  output: 'static',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  integrations: [
    sitemap({
      // /dziekuje, cała /nauka (przekierowana na edu.gerdziokoduje.pl; checklista noindex), /wycena, /odstapienie i kopia /dla-firm (kanoniczny /) to strony techniczne (noindex) - nie trafiają do mapy strony
      filter: (page) => !page.includes('/dziekuje') && !page.includes('/nauka') && !page.includes('/wycena') && !page.includes('/dla-firm') && !page.includes('/odstapienie') && !page.includes('/podglad'),
    }),
  ],
  vite: {
    define: {
      'import.meta.env.PUBLIC_TURNSTILE_SITE_KEY': JSON.stringify(turnstileSiteKey),
    },
  },
});
