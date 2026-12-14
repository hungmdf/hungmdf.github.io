import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const site = process.env.SITE_ORIGIN;
const base = process.env.SITE_BASE || '/';

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  integrations: site ? [sitemap({ filter: (url) => !new URL(url).pathname.endsWith('/yeu-thich/') })] : [],
});
