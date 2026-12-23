// Imports each product's docs (products.json) into src/content/docs/<id>/ and writes
// src/generated/sidebars.json for astro.config.mjs.
//
// Source of a product's docs, first match wins:
//   1. $<ID>_DOCS_DIR (e.g. KSP_DOCS_DIR=../azure-key-vault-key-storage-provider/docs)
//   2. products/<id>/<docs>  (the deploy workflow checks the product repo out there)
//   3. a shallow clone of <repo>@<ref> into products/<id>
//
// Conventions in a product's docs/ folder (see the product's CONTRIBUTING.md):
//   - Markdown pages with title/description frontmatter, no '# ' heading
//   - relative .md links between pages; images next to the pages
//   - sidebar.json: { "label", "items": [ "slug" | { "label", "slug" } | { "label", "items" } ] },
//     slugs relative to docs/, listing every page
//   - UPPERCASE *.md files are "moved" stubs for old GitHub links, not pages
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, posix, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const products = JSON.parse(readFileSync(join(root, 'products.json'), 'utf8'));
const errors = [];
const sidebars = {};

const isStub = (p) => /^[A-Z0-9_-]+\.md$/.test(p.split(sep).pop());

// Diagrams in a light and a dark variant are embedded twice, as GitHub shows them:
//   ![Architecture](diagrams/architecture.light.svg#gh-light-mode-only)
//   ![Architecture](diagrams/architecture.dark.svg#gh-dark-mode-only)
// Astro cannot resolve an image path with a fragment, so it is dropped here; the .light./.dark.
// part of the name survives in the hashed asset URL and src/styles/secotron.css hides the
// variant that does not match the Starlight theme. A theme fragment on an image whose name does
// not say the same mode would show in both themes, so it fails the import.
const themeFragment = /(\]\(|src=["'])((?![a-z]+:)[^)\s"'#]+)#gh-(light|dark)-mode-only(?=[)\s"'])/g;
const stripThemeFragments = (id, page, text) =>
  text.replace(themeFragment, (_, open, path, mode) => {
    if (!new RegExp(`\\.${mode}\\.[a-z]+$`, 'i').test(path)) {
      errors.push(`${id}: ${page}: ${path}#gh-${mode}-mode-only: name it <name>.${mode}.<ext>`);
    }
    return `${open}${path}`;
  });

for (const product of products) {
  const envDir = process.env[`${product.id.toUpperCase()}_DOCS_DIR`];
  const checkout = join(root, 'products', product.id);
  let src = envDir ?? join(checkout, product.docs);
  if (!existsSync(src)) {
    console.log(`cloning ${product.repo}@${product.ref} into products/${product.id}`);
    execFileSync('git', ['clone', '--quiet', '--depth=1', '--branch', product.ref, '--filter=blob:none', '--sparse',
      `https://github.com/${product.repo}.git`, checkout], { stdio: 'inherit' });
    execFileSync('git', ['-C', checkout, 'sparse-checkout', 'set', product.docs], { stdio: 'inherit' });
    src = join(checkout, product.docs);
  }

  const dest = join(root, 'src', 'content', 'docs', product.id);
  rmSync(dest, { recursive: true, force: true });
  cpSync(src, dest, {
    recursive: true,
    filter: (p) => !isStub(p) && !p.endsWith('sidebar.json') && !p.endsWith('.drawio'),
  });

  const pages = [];
  const walk = (d) => {
    for (const f of readdirSync(d)) {
      const p = join(d, f);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.mdx?$/.test(f)) pages.push(relative(dest, p).split(sep).join('/'));
    }
  };
  walk(dest);
  const slugs = pages.map((p) => p.replace(/\.mdx?$/, ''));

  // Relative links between pages (as GitHub renders them) become site URLs; images stay relative.
  const toUrl = (page, href) => {
    const [path, hash] = href.split('#');
    const target = posix.normalize(posix.join(posix.dirname(page), path)).replace(/\.mdx?$/, '');
    if (!slugs.includes(target)) errors.push(`${product.id}: ${page} links to ${href}: no such page`);
    const slug = target === 'index' ? '' : `${target.replace(/\/index$/, '')}/`;
    return `/${product.id}/${slug}${hash ? `#${hash}` : ''}`;
  };
  for (const page of pages) {
    const file = join(dest, page);
    const parts = readFileSync(file, 'utf8').split(/(^```[\s\S]*?^```)/m);
    for (let i = 0; i < parts.length; i += 2) {
      parts[i] = parts[i].replace(/\]\(((?![a-z]+:|#|\/)[^)\s]+?\.mdx?(?:#[^)\s]*)?)\)/g, (_, href) => `](${toUrl(page, href)})`);
      parts[i] = stripThemeFragments(product.id, page, parts[i]);
    }
    writeFileSync(file, parts.join(''));
  }

  const sidebar = JSON.parse(readFileSync(join(src, 'sidebar.json'), 'utf8'));
  const listed = [];
  const toSlug = (s) => {
    listed.push(s);
    if (!slugs.includes(s)) errors.push(`${product.id}: sidebar.json lists '${s}', no such page`);
    return [product.id, s === 'index' ? '' : s.replace(/\/index$/, '')].filter(Boolean).join('/');
  };
  const toItem = (i) =>
    typeof i === 'string' ? toSlug(i)
    : i.items ? { label: i.label, items: i.items.map(toItem) }
    : { ...i, slug: toSlug(i.slug) };
  const items = sidebar.items.map(toItem);
  for (const s of slugs) if (!listed.includes(s)) errors.push(`${product.id}: ${s} is not in sidebar.json`);
  sidebars[product.id] = items;
  console.log(`${product.id}: ${pages.length} pages from ${relative(root, src) || src}`);
}

if (errors.length) {
  console.error(errors.map((e) => `error: ${e}`).join('\n'));
  process.exit(1);
}
mkdirSync(join(root, 'src', 'generated'), { recursive: true });
writeFileSync(join(root, 'src', 'generated', 'sidebars.json'), `${JSON.stringify(sidebars, null, 2)}\n`);
