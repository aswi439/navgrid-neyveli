# Security Hardening – Neyveli Navigator

This document summarizes the security controls applied to the project and
the steps you should take before publishing the site publicly.

## What was added

1. **Helmet** – sets safe HTTP security headers (HSTS, X-Content-Type-Options,
   Referrer-Policy, X-Frame-Options, Cross-Origin-Resource-Policy, etc.).
2. **Content Security Policy (CSP)** – restricts script/style/image sources
   in production. Disabled in development so that Vite HMR keeps working.
3. **HSTS** – `max-age=2 years; includeSubDomains; preload` in production.
4. **CORS allowlist** – production only accepts origins from the
   `CORS_ALLOWED_ORIGINS` environment variable (comma-separated).
5. **Rate limiting** – global limiter (1000 req / 15 min / IP) plus a
   tighter limiter (100 req / 15 min / IP) on `/api/oauth` and `/auth`.
6. **Body-size limit reduced** from 50 MB → 1 MB (DoS hardening). File
   uploads should go through the storage proxy, not generic JSON routes.
7. **`x-powered-by` header disabled** – removes the Express fingerprint.
8. **`trust proxy` set to 1** – correct client IP for rate-limiting and
   secure-cookie detection behind a reverse proxy.
9. **Centralized error handler** – never leaks stack traces or internal
   messages to clients in production.
10. **Strict env validation** – `JWT_SECRET` and `DATABASE_URL` are
    required at startup in production; `JWT_SECRET` must be ≥ 32 chars.
11. **Healthcheck** added at `/healthz` (no sensitive data).

## What you must do before publishing

1. **Generate a strong `JWT_SECRET`** (≥ 32 random chars):
   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```
2. **Set environment variables** (in your hosting provider, not in git):
   - `NODE_ENV=production`
   - `JWT_SECRET=<the value from step 1>`
   - `DATABASE_URL=<your production DB url>`
   - `CORS_ALLOWED_ORIGINS=https://yourdomain.com`
   - `OAUTH_SERVER_URL`, `OWNER_OPEN_ID`, etc. as required
3. **Never commit `.env`** – it is already in `.gitignore`. Double-check
   with `git status` before pushing.
4. **Serve over HTTPS only** – HSTS only works on HTTPS.
5. **Rotate any API keys** that may have been shared during development.
6. **Run `npm audit` / `bun audit`** and patch any high/critical issues:
   ```bash
   npm audit --omit=dev
   ```
7. **Database** – make sure your DB user has the *minimum* privileges
   needed (no superuser); enable backups; restrict network access to the
   app's IP only.

## Local installation & run

```bash
bun install            # or: npm install
bun run dev:server     # or: npm run dev:server
```

## Production build & run

```bash
bun install --production=false
bun run build:server
NODE_ENV=production bun run start:server
```
