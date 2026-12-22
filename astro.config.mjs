// docs.secotron.eu: one Starlight site, one section (topic) per SECOTRON product, each with its
// own sidebar; shared header, search (Pagefind) and theme. Product pages are imported from the
// product repositories by scripts/import-products.mjs before the build.
import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import mermaid from 'astro-mermaid';
import starlightLinksValidator from 'starlight-links-validator';
import starlightSidebarTopics from 'starlight-sidebar-topics';

const products = JSON.parse(readFileSync(new URL('./products.json', import.meta.url), 'utf8'));
const sidebars = JSON.parse(readFileSync(new URL('./src/generated/sidebars.json', import.meta.url), 'utf8'));

export default defineConfig({
  site: 'https://docs.secotron.eu',
  trailingSlash: 'always',
  integrations: [
    mermaid({ autoTheme: true }),
    starlight({
      title: 'SECOTRON Docs',
      description: 'Documentation for SECOTRON products.',
      logo: { src: './src/assets/secotron-logo.png', alt: 'SECOTRON' },
      favicon: '/favicon.png',
      customCss: [
        '@fontsource-variable/inter',
        '@fontsource/poppins/600.css',
        '@fontsource/poppins/700.css',
        './src/styles/secotron.css',
      ],
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/SECOTRON' },
        { icon: 'email', label: 'Support', href: 'mailto:support@secotron.eu' },
      ],
      editLink: undefined,
      lastUpdated: false,
      head: [{ tag: 'meta', attrs: { name: 'theme-color', content: '#0a0e27' } }],
      plugins: [
        starlightSidebarTopics(
          products.map((p) => ({ id: p.id, label: p.label, link: `/${p.id}/`, icon: p.icon, items: sidebars[p.id] })),
          {
            exclude: ['/', '/404'],
            topics: Object.fromEntries(products.map((p) => [p.id, [`/${p.id}/**/*`]])),
          },
        ),
        starlightLinksValidator(),
      ],
    }),
  ],
});
