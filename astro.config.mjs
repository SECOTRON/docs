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
      // www.secotron.eu's default "Crisp System" type: Inter body and headings, JetBrains Mono code.
      customCss: ['@fontsource-variable/inter', '@fontsource/jetbrains-mono/400.css', './src/styles/secotron.css'],
      // Code blocks in the website's code colours (--code-bg / --code-border), one theme per mode.
      expressiveCode: {
        themes: ['github-dark', 'github-light'],
        styleOverrides: {
          borderRadius: '8px',
          borderColor: 'var(--secotron-code-border)',
          codeBackground: 'var(--secotron-code-bg)',
          codeFontFamily: 'var(--sl-font-mono)',
          frames: {
            editorTabBarBackground: 'var(--secotron-code-bg)',
            terminalTitlebarBackground: 'var(--secotron-code-bg)',
            terminalBackground: 'var(--secotron-code-bg)',
            frameBoxShadowCssValue: 'none',
          },
        },
      },
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/SECOTRON' },
        { icon: 'email', label: 'Support', href: 'mailto:support@secotron.eu' },
      ],
      editLink: undefined,
      lastUpdated: false,
      components: { Footer: './src/components/Footer.astro' },
      head: [
        { tag: 'meta', attrs: { name: 'theme-color', content: '#0a0e27', media: '(prefers-color-scheme: dark)' } },
        { tag: 'meta', attrs: { name: 'theme-color', content: '#f6f8fc', media: '(prefers-color-scheme: light)' } },
        // A few easter eggs (π, Konami code, console greeting): see public/easter-egg.js.
        { tag: 'script', attrs: { src: '/easter-egg.js', defer: true } },
        // Google Analytics 4 (SECOTRON - GA4), loaded only after consent: see public/consent.js.
        {
          tag: 'script',
          attrs: { src: '/consent.js', 'data-ga': 'G-W4VT3DHLVQ', 'data-privacy': 'https://www.secotron.eu/legal/#cookies', defer: true },
        },
      ],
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
