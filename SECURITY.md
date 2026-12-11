# Security Policy

## Supported versions

Only the latest commit on `main`, as deployed, is supported.

## Reporting a vulnerability

Please **do not open a public issue** for a security problem.

Report it privately through
[GitHub Security Advisories](https://github.com/smturag/portfolio_next/security/advisories/new),
or by email to the address published on the portfolio site.

Please include:

- what the issue is and which part of the app it affects,
- the steps needed to reproduce it,
- what an attacker could achieve with it.

You can expect an acknowledgement within 72 hours and an assessment within a
week.

## Scope and hardening notes

This project contains a small admin area that edits `data/portfolio.json` and
accepts file uploads. If you deploy your own copy, note the following:

- `ADMIN_USERNAME`, `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` **must** be set
  to real values in the deployment environment. The app refuses to issue a
  session if `ADMIN_SESSION_SECRET` is missing in production.
- The session is an HMAC-signed, `HttpOnly`, `SameSite=Lax` cookie. It is never
  readable from JavaScript, and the password is never sent to the browser.
- `middleware.js` gates `/admin` and every mutating `/api` request. Write
  endpoints verify the session again server-side; the middleware is defence in
  depth, not the only check.
- Uploads are restricted by extension, MIME type and size, and filenames are
  normalised before being stored.
- Never commit `.env.local` or a real `BLOB_READ_WRITE_TOKEN`.
