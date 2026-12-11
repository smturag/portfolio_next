<div align="center">

# S M Turag — Portfolio

**A fast, accessible, self-editing portfolio built on the Next.js App Router.**

Server-rendered content, a token-driven Tailwind design system with verified
colour contrast, and a built-in admin panel that edits the live site without a
redeploy.

[![CI](https://github.com/smturag/portfolio_next/actions/workflows/ci.yml/badge.svg)](https://github.com/smturag/portfolio_next/actions/workflows/ci.yml)
[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-18-087ea4?logo=react&logoColor=white)](https://react.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-4f62e0.svg)](LICENSE)

[Live site](https://smturag.com) · [Report a bug](https://github.com/smturag/portfolio_next/issues/new?template=bug_report.yml) · [Request a feature](https://github.com/smturag/portfolio_next/issues/new?template=feature_request.yml)

</div>

---

## Contents

- [What this is](#what-this-is)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Quick start](#quick-start)
- [Environment variables](#environment-variables)
- [Project structure](#project-structure)
- [Content model](#content-model)
- [Admin panel](#admin-panel)
- [Design system](#design-system)
- [Scripts](#scripts)
- [Deployment](#deployment)
- [Security](#security)
- [Contributing](#contributing)
- [License](#license)

## What this is

A single-page portfolio — hero, about, services, experience, stack, work and
contact — rendered on the server from one JSON document, with an authenticated
admin area for editing that document in place.

Three ideas shape the codebase:

1. **Content is data, not markup.** Every heading, bullet and link lives in
   `data/portfolio.json`. Components take props; nothing is hard-coded.
2. **The server renders the page.** The home page is a server component, so the
   full content is in the HTML for crawlers and the first paint — no loading
   spinner, no client-side fetch waterfall.
3. **Design decisions live in one place.** Colour, type scale, radii, shadows
   and motion are declared once in `src/app/globals.css` and exposed to
   Tailwind through `@theme inline`. Components use semantic utilities such as
   `bg-surface` and `text-fg-muted` — never a raw hex, and never a `dark:`
   variant.

## Features

**Public site**

- Server-rendered content with full metadata, Open Graph tags, `sitemap.xml`,
  `robots.txt` and JSON-LD `Person` structured data
- Dark and light themes, system-aware, persisted, applied before first paint so
  there is no flash of the wrong palette — one set of utilities serves both,
  because the theme swaps the variables the utilities point at
- Fluid type and spacing scale — one layout from 320px to ultrawide, no
  breakpoint cliffs
- Scroll-spy navigation, a full-screen mobile drawer, and a skip link
- Project grid with tag filtering derived from the data, and generated cover
  art for any project without a screenshot — a unique abstract cover per
  project, drawn from its title and tags
- Categorised technical stack, grouped from the data rather than hand-laid-out
- Draft projects: entries stay out of the HTML entirely until published
- Keyboard accessible throughout, with visible focus and `prefers-reduced-motion`
  honoured by every animation
- Zero UI dependencies: icons are inline SVG, the role rotator and marquee are
  hand-written

**Admin**

- HMAC-signed, `HttpOnly` session cookie — the password never reaches the browser
- `middleware.js` gates `/admin` and every mutating API request; route handlers
  verify the session again
- Rate-limited sign-in, constant-time credential comparison
- Add, edit, reorder and delete every collection; unsaved-change warning
- Résumé and image uploads validated by extension, MIME type and size
- Writes to Vercel Blob in production, to the local file in development

## Tech stack

| Layer     | Choice                                                    |
| --------- | --------------------------------------------------------- |
| Framework | Next.js 14 (App Router, server components)                |
| UI        | React 18                                                  |
| Styling   | CSS Modules + custom-property design tokens               |
| Motion    | Framer Motion (scroll reveals only)                       |
| Type      | Space Grotesk · Inter · JetBrains Mono (`next/font`)      |
| Storage   | Vercel Blob in production, filesystem in dev              |
| Auth      | Web Crypto HMAC session cookie + Edge middleware          |
| Quality   | ESLint (`next/core-web-vitals`), Prettier, data validator |

No component library, no icon package, no state library — icons are inline SVG
and the few repeated patterns (`.btn`, `.chip`, `.input`) live in a single
`@layer components` block.

## Quick start

Requires **Node 20 or newer**.

```bash
git clone https://github.com/smturag/portfolio_next.git
cd portfolio_next
npm install

cp .env.example .env.local   # then set the admin credentials
npm run dev
```

| URL                           | What it is     |
| ----------------------------- | -------------- |
| <http://localhost:3000>       | the portfolio  |
| <http://localhost:3000/login> | admin sign-in  |
| <http://localhost:3000/admin> | content editor |

Without `ADMIN_PASSWORD` set, development accepts `admin` / `admin`. That
fallback is disabled in production builds.

## Environment variables

Copy `.env.example` to `.env.local`. Nothing is required to view the site; the
admin area needs the first three.

| Variable                | Required                  | Purpose                                                               |
| ----------------------- | ------------------------- | --------------------------------------------------------------------- |
| `ADMIN_USERNAME`        | for admin                 | Admin login name. Defaults to `admin`.                                |
| `ADMIN_PASSWORD`        | **yes in production**     | Admin password. Without it, production refuses admin access entirely. |
| `ADMIN_SESSION_SECRET`  | **yes in production**     | Signs the session cookie. Generate with `openssl rand -hex 32`.       |
| `BLOB_READ_WRITE_TOKEN` | for persistence on Vercel | Vercel Blob token. Without it, edits write to the local filesystem.   |
| `NEXT_PUBLIC_SITE_URL`  | recommended               | Canonical origin for metadata, Open Graph, sitemap and robots.        |

> On Vercel, the filesystem is read-only and ephemeral. **Set
> `BLOB_READ_WRITE_TOKEN` or admin edits will not persist.**

## Project structure

```
.
├── .github/                   # CI, Dependabot, issue & PR templates, CODEOWNERS
├── data/
│   └── portfolio.json         # all site content — the single source of truth
├── public/
│   ├── assets/                # committed portrait, résumé, project shots, OG image
│   └── uploads/               # runtime uploads (git-ignored)
├── scripts/
│   └── validate-data.mjs      # schema check for portfolio.json, run in CI
└── src/
    ├── middleware.js          # route protection (Edge runtime)
    ├── app/
    │   ├── layout.jsx         # fonts, metadata, header & footer
    │   ├── page.jsx           # home page — server component
    │   ├── globals.css        # scales, Tailwind theme, base, shared patterns
    │   ├── robots.js
    │   ├── sitemap.js
    │   ├── not-found.jsx
    │   ├── admin/             # content editor (client)
    │   ├── login/             # sign-in page
    │   └── api/
    │       ├── auth/          # login · logout · session
    │       ├── portfolio/     # GET content · PUT content (authenticated)
    │       └── upload/        # authenticated, validated file upload
    ├── components/
    │   ├── layout/            # SiteHeader · SiteFooter · ThemeToggle · ThemeScript · ScrollProgress
    │   ├── sections/          # Hero · About · Services · Experience · Projects · Contact
    │   ├── ui/                # Icon · Reveal · SectionHeading · RoleRotator · Marquee
    │   └── admin/             # Field · Repeater · UploadField
    └── lib/
        ├── auth.js            # session signing & verification, credential check
        ├── portfolioStore.js  # read/write content (Blob or filesystem)
        └── siteConfig.js      # site URL, nav sections, JSON-LD
```

Components are styled with Tailwind utilities; there are no per-component
stylesheets.

## Content model

`data/portfolio.json` has seven top-level keys:

| Key            | Shape  | Drives                                                            |
| -------------- | ------ | ----------------------------------------------------------------- |
| `siteSettings` | object | Brand name, every section eyebrow and title, footer, social links |
| `personal`     | object | Name, contact details, portrait, résumé, rotating roles, bio      |
| `services`     | array  | The numbered services list                                        |
| `experience`   | array  | The work timeline, with bullets and shipped links                 |
| `education`    | array  | The education block in About                                      |
| `skills`       | array  | The stack list and the hero marquee                               |
| `projects`     | array  | The project grid; the first entry is featured                     |

Two fields are worth calling out:

- **`skills[].category`** groups the stack section. Add a new category simply by
  typing it on a skill; the section picks it up and orders groups as the data
  does.
- **`projects[].draft`** keeps an entry out of the live site. Drafts are
  filtered on the server, so an unpublished project never appears in the page
  source. A project also stays hidden until it has both a title and a
  description.

Every array entry needs a unique `id` — it is the React key. The validator
enforces this:

```bash
npm run validate:data
```

It checks required fields, unique ids, email format and URL shape, and fails the
build before a bad edit can reach the site.

## Admin panel

1. Sign in at `/login`.
2. Edit any tab — Profile, Site copy, Services, Experience, Education, Skills,
   Projects.
3. Press **Save changes**. The live site reflects them on the next request.

New projects start as drafts. Fill in the title and description, then flip
**Published** to put one on the site.

File uploads apply immediately and update the matching field for you, so a new
résumé or portrait needs no separate save.

Because the panel writes to `data/portfolio.json` in development, content edits
made locally show up as a normal git diff — review and commit them like code.

## Design system

Everything visual is a token in `src/app/globals.css`:

| Group    | Examples                                                                    |
| -------- | --------------------------------------------------------------------------- |
| Surfaces | `--bg` · `--bg-sunken` · `--surface` · `--surface-hover`                    |
| Lines    | `--line` · `--line-strong` · `--line-bold`                                  |
| Text     | `--fg` · `--fg-muted` · `--fg-subtle`                                       |
| Accent   | `--accent` · `--accent-soft` · `--accent-line` · `--accent-contrast`        |
| Type     | `--font-display` · `--font-sans` · `--font-mono` · `--step--2` … `--step-5` |
| Space    | `--space-1` … `--space-10` · `--gutter` · `--shell`                         |
| Motion   | `--ease` · `--t-fast` · `--t-base` · `--t-slow`                             |

Switching the theme reassigns the same names under `[data-theme='light']`, so
components need no theme-specific code. To re-brand the site, change `--accent`
and the three font variables.

Shared primitives — `.btn`, `.card`, `.chip`, `.input`, `.notice`, `.eyebrow`,
`.shell`, `.section` — are also in `globals.css`. Anything component-specific
goes in that component's module.

## Scripts

| Script                  | What it does                                  |
| ----------------------- | --------------------------------------------- |
| `npm run dev`           | Development server at <http://localhost:3000> |
| `npm run build`         | Production build                              |
| `npm run start`         | Serve the production build                    |
| `npm run lint`          | ESLint (`next/core-web-vitals`)               |
| `npm run lint:fix`      | ESLint with autofix                           |
| `npm run format`        | Prettier, writing changes                     |
| `npm run format:check`  | Prettier in check mode (what CI runs)         |
| `npm run validate:data` | Validate `data/portfolio.json`                |
| `npm run verify`        | All of the above, in CI order                 |

## Deployment

Built for Vercel, but it is a standard Next.js app and runs anywhere Node 20 does.

1. Import the repository into Vercel.
2. Create a Blob store and copy its read/write token.
3. Set `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`,
   `BLOB_READ_WRITE_TOKEN` and `NEXT_PUBLIC_SITE_URL` for the Production
   environment.
4. Deploy. `npm run build` is the build command; no other configuration needed.

CI runs lint, formatting, data validation and a production build against Node 20
and 22 on every push and pull request.

## Security

The admin area is small but it writes files, so it is treated as a real
attack surface:

- the password is compared server-side, in constant time, and never sent to the client;
- the session is an HMAC-signed, expiring, `HttpOnly`, `SameSite=Lax` cookie;
- `src/middleware.js` blocks `/admin` and all mutating API calls without a valid session, and the route handlers check again;
- sign-in is rate limited per IP;
- uploads are checked by extension, MIME type and size, and filenames are normalised;
- security headers (`nosniff`, `SAMEORIGIN`, a strict referrer policy, a locked-down permissions policy) are set in `next.config.js`.

Found a problem? Please read [SECURITY.md](SECURITY.md) — report it privately,
not as a public issue.

## Contributing

Issues and pull requests are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) covers
setup, the checks to run, and the conventions this codebase follows. By taking
part you agree to the [Code of Conduct](CODE_OF_CONDUCT.md).

## License

[MIT](LICENSE) © S M Turag

The code is free to reuse. Please replace the content in `data/portfolio.json`
and the files in `public/assets/` with your own — the résumé, portrait and
project screenshots are personal.
