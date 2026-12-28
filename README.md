# Bechedaw Web (`web/`)

Next.js **16.5.3** (App Router) + React **19.3.1** + TypeScript +
Tailwind CSS **v4** storefront and dashboards for Bechedaw.com.
Full documentation: [`../FRONTEND_REFERENCE.md`](../FRONTEND_REFERENCE.md)
(routes, auth/session handling, upload component) and
[`../BACKEND_API_REFERENCE.md`](../BACKEND_API_REFERENCE.md) (API).

> Tailwind v4 note: styles use `@import "tailwindcss"` in
> `app/globals.css`, compiled by `@tailwindcss/postcss`
> (`postcss.config.mjs`). There is no Tailwind v3 config — if the site
> ever renders unstyled, check this PostCSS wiring first.

## Installation & development

```bash
cd web
npm install
cp .env.example .env.local
npm run dev        # http://localhost:3000
```

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | yes | API origin, e.g. `http://localhost:5000` (`/api` appended automatically) |
| `NEXT_PUBLIC_AUTH_URL` | recommended | Better Auth origin; defaults to the API URL |
| `NEXT_PUBLIC_FRONTEND_URL` | optional | Absolute frontend origin used as the post-Google-OAuth return URL; defaults to `http://localhost:3000`. Must be in the backend's `TRUSTED_ORIGINS` |

All variables are browser-visible by design — never add secrets here
(Stripe, ImgBB, and Gemini keys live only in the backend).

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run lint` | ESLint (0 errors expected) |
| `npx tsc --noEmit` | TypeScript check |
| `npm run build` | Production build |
| `npm start` | Serve the production build |

## Main routes

Public: `/`, `/listings`, `/listings/[id]`, `/categories`, `/about`,
`/contact`, `/terms`, `/login`, `/register`, `/become-seller`,
`/payment/success`, `/payment/cancelled`, `/unauthorized`, 404 page.

Dashboards (route-guarded; backend enforces authorization):
buyer `/dashboard/user/*` (orders, wishlist, reviews, profile,
become-seller), seller `/dashboard/seller/*` (listings CRUD, sales,
purchases, profile), admin `/dashboard/admin/*` (users, sellers,
listings, categories, orders, transactions, reviews).

## Authentication & backend connection

- Better Auth React client (`lib/auth-client.ts`, JWT plugin); session
  cookie + JWT bearer via the centralized client in `lib/api.ts`.
- `components/AuthProvider.tsx` loads the backend profile
  (`GET /api/users/me`) and **never clears the session on API errors**,
  so refreshes and Stripe redirects keep the user signed in.
- Login/Register include **Continue with Google** (existing Better Auth
  client, absolute frontend `callbackURL`); Google sign-up always
  creates a buyer account.
- Listing/profile images upload through the backend
  (`POST /api/uploads/image` → ImgBB) via `components/ImageUpload.tsx`
  (preview, progress, remove); forms store the returned URLs.

## Deployment

Set `NEXT_PUBLIC_API_URL`/`NEXT_PUBLIC_AUTH_URL` to the deployed API
origin and `NEXT_PUBLIC_FRONTEND_URL` to the deployed web origin, then
`npm run build && npm start` (or deploy to Vercel). The backend's
`FRONTEND_URL`/`TRUSTED_ORIGINS` must include this origin for CORS,
Better Auth redirects, and Stripe return URLs.
