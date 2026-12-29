# SECOTRON Docs

Source of **[docs.secotron.eu](https://docs.secotron.eu)**: documentation for every SECOTRON
product in one [Starlight](https://starlight.astro.build) site, with a section and sidebar per
product, shared search and theme.

The pages themselves live in each **product repository** (`docs/`), next to the code and the
tests that run them. This repository only assembles them:

| Product | Section | Pages from |
| --- | --- | --- |
| Azure Key Vault KSP | [/ksp/](https://docs.secotron.eu/ksp/) | [SECOTRON/azure-key-vault-key-storage-provider `docs/`](https://github.com/SECOTRON/azure-key-vault-key-storage-provider/tree/main/docs) |
| HTTP Client provider | [/httpclient/](https://docs.secotron.eu/httpclient/) | [SECOTRON/terraform-provider-httpclient `website/`](https://github.com/SECOTRON/terraform-provider-httpclient/tree/main/website) |
| Resource Naming Tool | [/resourcenamingtool/](https://docs.secotron.eu/resourcenamingtool/) | [SECOTRON/terraform-provider-resourcenamingtool `website/`](https://github.com/SECOTRON/terraform-provider-resourcenamingtool/tree/main/website) |

## How it builds

`scripts/import-products.mjs` copies each product's `docs/` (listed in `products.json`) into
`src/content/docs/<id>/`, turns relative `.md` links into site URLs and reads the product's
`docs/sidebar.json` into its sidebar topic. Astro then builds the site, Pagefind indexes it and
[starlight-links-validator](https://github.com/HiDeoo/starlight-links-validator) fails the build
on any broken internal link or anchor.

The **Build and deploy** workflow publishes to GitHub Pages on:

- a push to `main` here;
- `repository_dispatch` (`product-docs-updated`), sent by a product repository when its `docs/`
  changes on `main`;
- a daily schedule (fallback), and by hand (*Run workflow*).

Product docs are always taken from the product repository's `main`: no submodule to bump.

## Local preview

```bash
npm ci
npm run dev            # clones each product's docs/ into products/ on first use
KSP_DOCS_DIR=../azure-key-vault-key-storage-provider/docs npm run dev   # use a local checkout
```

## Adding a product

1. In the product repository: a `docs/` folder following the conventions below, and a workflow
   that sends `repository_dispatch` (`product-docs-updated`) to this repository when `docs/**`
   changes on `main` (see the KSP repository's `.github/workflows/docs-dispatch.yml`).
2. Here: an entry in `products.json`, a checkout step for it in
   `.github/workflows/deploy.yml`, and a card on `src/content/docs/index.mdx`.

**Conventions for a product's `docs/`**

- Markdown pages (`.md`; `.mdx` for components such as `<Tabs>` with PowerShell/bash variants)
  with `title` and `description` frontmatter and no `# ` heading.
- Links between pages are relative `.md` paths, so they also work on GitHub.
- `docs/sidebar.json` lists every page: `{ "label", "items": [ "slug" | { "label", "slug" } |
  { "label", "items" } ] }`, slugs relative to `docs/`.
- UPPERCASE `.md` files are "moved" stubs for old links and are skipped.
- Diagrams with a light and a dark variant are embedded twice, named `<name>.light.<ext>` and
  `<name>.dark.<ext>`, with GitHub's theme fragments so github.com shows the right one:

  ```md
  ![Architecture](diagrams/architecture.light.svg#gh-light-mode-only)
  ![Architecture](diagrams/architecture.dark.svg#gh-dark-mode-only)
  ```

  The import drops the fragments (Astro cannot resolve an image path with one) and the theme
  hides the variant that does not match the light/dark switch. A fragment on a file whose name
  does not carry the same `.light.`/`.dark.` fails the import. The two files must differ: Astro
  stores identical files once, under one of the two names. `.drawio` sources are not copied.

Branding follows [secotron.eu](https://www.secotron.eu) (`assets/css/main.css`, default "Crisp
System" type): `src/styles/secotron.css`, dark by default, light as `body.theme-light`.
