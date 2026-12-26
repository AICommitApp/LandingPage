# AICommit — Landing Page

Marketing site for **[AICommit](https://aicommit.app)** — a JetBrains IDE plugin that generates
git commit messages from your staged diff. Live at **https://aicommit.app**.

Built with **Next.js 15** (Pages Router) + TypeScript + **Tailwind CSS**, with `framer-motion`
for animation and self-hosted **Zed Sans / Zed Mono** fonts via `next/font/local`. Deployed as a
**Cloudflare Worker** via OpenNext.

## Getting started

```bash
npm install
npm run dev          # http://localhost:3000
```

Edit the home page from `components/home/HomePage.tsx`; its copy and sample data are in
`components/home/data.ts` and `components/home/sections.tsx`. Inner pages use `components/landing/*`.
Node 20+ (`.node-version` pins v22).

### Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Local dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint (`next/core-web-vitals`) |
| `npm run test:seo` | Builds, then asserts the SEO output — SSR metadata, JSON-LD, `robots.txt`, `sitemap.xml`, the agent-readable files, and the `next.config.js` headers/redirects |
| `npm run build:cf` | Cloudflare build — `next build --webpack` then OpenNext adapt → `.open-next/` |
| `npm run preview` | Build + run the Worker locally (`wrangler dev`) |
| `npm run deploy` | Build + `wrangler deploy` |

Requires **Node 20+**. Builds use `--webpack` (Turbopack 16.x mishandles `next/font/local` multi-file `src` arrays).

## Deployment — Cloudflare (OpenNext)

Deployed to **Cloudflare** via [OpenNext](https://opennext.js.org/cloudflare) —
**[`@opennextjs/cloudflare`](https://github.com/opennextjs/opennextjs-cloudflare)**, the official
successor to the now-deprecated `@cloudflare/next-on-pages`. OpenNext adapts the Next.js
**standalone** build into a Cloudflare **Worker**, so `next.config.js` `redirects()` and `headers()`
run at the Worker runtime — the **www → apex 301**, the `X-Robots-Tag: noindex` on the agent files,
and the long-lived cache headers all originate from `next.config.js` (no porting to
`_redirects`/`_headers`). Worker entry + static-assets binding live in `wrangler.jsonc`;
adapter config in `open-next.config.ts`.

Production deploys from **Workers Builds** on Worker `aicommit-landing` when `main`
is updated (`npm run build:cf` then `npx wrangler deploy`). Do not use Cloudflare
Pages Git builds (`@cloudflare/next-on-pages`); the Pages project is kept only as
a domain/analytics archive. Manual deploy remains `npm run deploy`.

Domains: `aicommit.app` (apex) is the custom domain; `www.aicommit.app` 301-redirects to it.

## Project layout

| Path | Purpose |
| --- | --- |
| `pages/index.tsx` | Home page |
| `pages/404.tsx` | Branded git-terminal 404 (see `components/notfound/README.md`) |
| `components/home/` | Home page: the scroll scene, the tool-window demo and the other sections |
| `components/landing/` | Shell and sections of the inner pages (`SiteChrome`, `Header`, `FinalCTA`, …) |
| `components/ui/` | Shared UI bits |
| `lib/seo.ts` | Titles, description, FAQ, and the JSON-LD structured data |
| `public/` | `robots.txt`, `sitemap.xml`, OG image, fonts, and agent-readable resources (`llms.txt`, `llms-full.txt`, `index.md`, `.well-known/ai-agent.json`) |
| `tests/seo-output.test.mjs` | Guards the SEO / structured-data output |
