# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev`: dev server (Next.js 15 with Turbopack)
- `npm run build`: static export to `out/` (`output: "export"` in [next.config.js](next.config.js))
- `npm run lint`: `next lint` (extends `next/core-web-vitals`; existing lint errors are a known TODO)
- `ANALYZE=true npm run build`: build with `@next/bundle-analyzer`

There is no test suite. The `generate-sitemap` script points to `generate-sitemap.js`, which does not exist.

Both `package-lock.json` and `pnpm-lock.yaml` are present. CI uses **npm** (`npm ci`), so keep `package-lock.json` in sync when changing dependencies.

## Deployment

[.github/workflows/nextjs.yml](.github/workflows/nextjs.yml) builds on every push to `main` and deploys `out/` to GitHub Pages. `actions/configure-pages` with `static_site_generator: next` injects `basePath` at build time. Because the site is a static export:
- There are no API routes, server actions, middleware, or runtime server features.
- Every dynamic route needs `generateStaticParams`.
- Images are `unoptimized: true`.

`.next/` and `out/` are build output, but they are not in `.gitignore` and are currently tracked. Don't hand-edit them.

## Architecture

- Stack: Next.js App Router, React 19, plain JS/JSX (no TypeScript), Tailwind CSS v4 (via `@tailwindcss/postcss` and `@import "tailwindcss"` in [app/globals.css](app/globals.css)), framer-motion, and FontAwesome.
- The `@/*` path alias maps to the repo root ([jsconfig.json](jsconfig.json)). Images are imported statically from `@/public/...`, for example for blur placeholders.
- [app/layout.jsx](app/layout.jsx) wraps everything in [app/ClientWrapper.jsx](app/ClientWrapper.jsx). That component renders `null` until it mounts, so the whole UI is rendered only on the client, and it adds the global `Navbar` and the top progress bar (nprogress).
- **Home page** [app/(root)/page.jsx](app/(root)/page.jsx) is a CSS scroll-snap container (`.snap-container` / `.section` in [app/globals.css](app/globals.css)). Its sections have the ids `home`, `about`, `projects` and `contact`, so other pages link back with hashes like `/#projects`. [components/Sidebar.jsx](components/Sidebar.jsx) scrolls to those ids and uses an IntersectionObserver to highlight the active section and sync the URL hash. It replaced fullpage.js, which was removed because of its license-key requirement.
- **Project data is centralized** in [json/data.json](json/data.json) under `Projects[]`. Each entry has `slug`, `title`, `desc[]`, `year`, `preview`, `code`, `thumbnail`, `images[]`, `tech[]`, `category[]` and `show`.
  - `/projects` lists the entries with `show: true` and filters them by numeric category: 1 = Web, 2 = App, 9 = Other.
  - `/projects/[slug]` is generated statically from this file.
  - `/projects/archive` lists all entries.
  - To add a project, add an entry here and put its images under `public/image/projects/...`.
  - The "Highlight" section on `/projects` is hard-coded in [app/projects/page.jsx](app/projects/page.jsx), not driven by the JSON.
- `/about` is built from the section components in `app/about/components/` (experience, education, skills, quote, and a Spotify "now playing" widget). The widget reads `NEXT_PUBLIC_SPOTIFY_*` env vars on the client.
