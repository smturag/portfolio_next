# Contributing

Thanks for your interest in this project. It is a personal portfolio, but the
codebase is open and contributions — bug fixes, accessibility improvements,
documentation — are welcome.

## Getting set up

```bash
git clone https://github.com/smturag/portfolio_next.git
cd portfolio_next
npm install
cp .env.example .env.local   # then edit the admin credentials
npm run dev
```

The site runs at <http://localhost:3000>. The admin panel is at
<http://localhost:3000/admin> and signs in through `/login`.

## Before you open a pull request

Run the same checks CI runs:

```bash
npm run validate:data   # data/portfolio.json is well-formed
npm run format:check    # Prettier
npm run lint            # ESLint (next/core-web-vitals)
npm run build           # production build must succeed
```

`npm run format` fixes formatting for you.

## Project conventions

- **App Router only.** Everything lives under `src/app`. Prefer server
  components; add `'use client'` only when a component needs state, effects or
  browser APIs.
- **Styling is Tailwind CSS v4 on top of design tokens.** Use the semantic
  utilities — `bg-surface`, `text-fg-muted`, `border-line`, `text-accent-text`
  — never a raw hex and never a Tailwind palette colour such as `slate-800`.
  The scales live in `src/app/globals.css`.
- **No `dark:` variants.** The theme swaps the variables the utilities point
  at, so one class is already correct in both themes. If you find yourself
  reaching for `dark:`, the token you want is probably missing.
- **A new shared pattern goes in `@layer components`.** A one-off stays as
  utilities in the component. Don't add `.module.css` files.
- **Check colour contrast.** Text must pass WCAG AA against its background. The
  existing steps do; a new colour needs checking.
- **Both themes matter.** Every change must look correct in dark _and_ light
  theme. Tokens handle this if you use them.
- **Content lives in `data/portfolio.json`.** Components read it through props;
  they never hard-code copy that the owner should be able to edit.
- **Accessibility is not optional.** Keyboard focus must stay visible,
  interactive elements need accessible names, and images need `alt` text.

## Commit messages

[Conventional Commits](https://www.conventionalcommits.org/):

```
feat(hero): add rotating role headline
fix(admin): keep unsaved edits when switching tabs
chore(deps): bump next to 14.2.35
docs: document the BLOB_READ_WRITE_TOKEN variable
```

## Reporting bugs

Open an issue using the bug report template. For anything security related,
read [SECURITY.md](SECURITY.md) first — please do not file a public issue.
