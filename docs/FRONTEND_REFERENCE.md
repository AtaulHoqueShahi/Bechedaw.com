# Bechedaw Frontend Reference

The storefront and dashboards live in `web/` — Next.js **16.5.3** (App
Router), React **19.3.1**, TypeScript, Tailwind CSS **v4** (via
`@tailwindcss/postcss`; see `postcss.config.mjs` — there is no Tailwind
v3 config), Framer Motion, Lucide icons, Sonner toasts. This document
lists only routes and components that exist in the source.

## Architecture

```
web/
  app/            App Router pages (see route map below)
  components/     Navbar, Footer, ListingCard, AssistantChat, DashboardShell,
                  RouteGuard, AuthProvider, NotificationsBell, ListingForm,
                  ProfileForm, ImageUpload, BecomeSeller, ui primitives
  lib/            api.ts (fetch client), auth-client.ts (Better Auth client),
                  types.ts, format.ts, utils.ts
  next.config.ts  remote image patterns
  postcss.config.mjs
```

`app/layout.tsx` sets fonts (Sora display + Inter), imports
`globals.css`, and wraps the app in `AuthProvider` + `Navbar`/`Footer` +
floating `AssistantChat` + Sonner `Toaster`.

### Authentication & session handling

- `lib/auth-client.ts` — Better Auth React client (`jwtClient` plugin),
  base URL from `NEXT_PUBLIC_AUTH_URL` (fallback `NEXT_PUBLIC_API_URL`),
  cookies always included.
- `components/AuthProvider.tsx` — `useSession()` from Better Auth, then
  loads the full profile from `GET /api/users/me`. **A transient API
  failure never clears the session**: it falls back to the Better Auth
  session profile and keeps the user signed in. Context exposes
  `{ user, loading, refresh, logout }`.
- `lib/api.ts` — single fetch client: base from `NEXT_PUBLIC_API_URL`
  (origin; `/api` appended when missing), sends the session cookie **and**
  a JWT bearer (`authClient.token()`) when available; throws `ApiError`
  with the server message; never logs the user out on request failures.
- `components/RouteGuard.tsx` — client-side guard with a loading spinner
  (no wrong-dashboard flash) and `/unauthorized` redirects. All real
  authorization is enforced by the backend.

### Google login / registration

Login (`app/login/page.tsx`) and Register (`app/register/page.tsx`) both
have a **Continue with Google** button (operational notes):

```ts
await signIn.social({
  provider: "google",
  callbackURL: `${FRONTEND_ORIGIN}/`, // NEXT_PUBLIC_FRONTEND_URL || "http://localhost:3000"
});
```

The callback URL must be **absolute frontend** origin — a relative `"/"`
resolves to the API origin (:5000) and strands the user there. Google's
own redirect URI (backend callback) stays
`{BETTER_AUTH_URL}/api/auth/callback/google`. Google sign-up always
creates a normal buyer account (server-side hook); the Register page
says so explicitly when "I want to Sell" is selected. Both forms keep
full email/password flows with loading and error states.

## Route map (actual `page.tsx` files)

### Public
| Route | Purpose |
|---|---|
| `/` | Homepage: hero, popular categories (dynamic), featured listings (dynamic), How It Works, Why Bechedaw, seller CTA |
| `/listings` | Browse: URL-synced search/filter/sort/pagination (server-side) |
| `/listings/[id]` | Details: gallery, seller card, reviews, wishlist, Buy Now → shipping modal → Stripe |
| `/categories` | Category cards with live counts |
| `/about`, `/contact`, `/terms` | Static content pages |
| `/login`, `/register` | Email/password + Google (above) |
| `/become-seller` | Seller application form + status |
| `/unauthorized`, `not-found` (404) | Error pages |
| `/payment/success` | Reads `session_id`, calls `POST /payments/verify`, shows verified/failed states with retry (never trusts the landing alone) |
| `/payment/cancelled` | Explains cancellation, keeps session, retry payment without duplicate order |

### Buyer dashboard (`/dashboard/user`, role user/seller/admin-gated by page)
`/dashboard/user` overview (orders/spent/wishlist/recent) ·
`/orders` list · `/orders/[id]` timeline, mark-delivered, review form,
receipt download, retry payment · `/wishlist` · `/reviews` ·
`/become-seller` · `/profile`.

### Seller dashboard (`/dashboard/seller`, approved sellers; pending sellers see an application-status screen)
Overview (listings by status, revenue, pending shipments, recent
orders) · `/listings` management table · `/listings/create` ·
`/listings/[id]/edit` · `/sales` (mark shipped) · `/purchases` ·
`/profile` (business fields).

### Admin dashboard (`/dashboard/admin`, admin role)
Overview (platform analytics + monthly trend bars) · `/users`
(search, ban/unban, promote) · `/sellers` (applications approve/reject +
account suspend/reinstate) · `/listings` (moderate/feature) ·
`/categories` (CRUD) · `/orders` · `/transactions` · `/reviews`
(moderation) · `/profile`.
`/dashboard` redirects by role.

## Key components

- **Navbar** — logo, section links, product search (routes to
  `/listings?search=…`), profile dropdown (role-aware dashboard, My
  Listings/My Orders/Wishlist/Profile/Logout), mobile hamburger menu.
- **Footer** — brand blurb, quick links, contact info, social icons
  (Facebook, **X**, Instagram, LinkedIn at fixed 16px), newsletter form.
- **ListingCard** — image (fallback stock photo), condition badge,
  price/category/location, wishlist heart (real API), hover lift.
- **ListingForm** — create/edit with validation; images via
  `ImageUpload` (multiple, first = cover); payload stores uploaded URLs.
- **ProfileForm** — name/phone/address + profile image upload (or paste
  URL); seller mode adds business fields.
- **ImageUpload** — file picker (JPEG/PNG/WebP/GIF, ≤5 MB client check),
  preview grid with remove buttons, per-file progress bar (XHR,
  credentials + bearer JWT), inline errors/toasts. Posts
  `multipart/form-data` field `image` to `POST /api/uploads/image`;
  the ImgBB key never reaches the browser.
- **AssistantChat** — floating "Bechedaw Assistant" widget. Sends the
  free-text request to `POST /api/ai-assistant/chat`, renders the reply
  plus clickable real-listing cards (title/price/location from MongoDB),
  typing indicator while waiting.
- **DashboardShell / NotificationsBell** — role sidebar + notification
  dropdown (unread badge, mark-read/read-all) shared by all dashboards.
- **BecomeSeller** — application form (business name/description + NID
  reference *text* — identity documents are not uploaded to ImgBB),
  status list, approved-seller state.
- **ui.tsx** — `Badge`, `SkeletonCard`, `EmptyState`, `StatCard`, button/
  input class constants, `ConfirmButton` for destructive actions.

## Search & filtering (Browse page)

State lives in the URL (`search, category, condition, location,
minPrice, maxPrice, sort, page`) via `useSearchParams`; changes call
`router.replace` and the backend does the MongoDB query. Sorts: newest,
price ↑/↓, most popular (views). Pagination renders server metadata
(total/pages). Wishlist hearts reflect the signed-in user's saved ids.

## Wishlist, orders, reviews (frontend behavior)

- Wishlist buttons call `POST/DELETE /users/me/wishlist/:id` (the
  `/api/wishlist` aliases are equivalent); the wishlist page lists saved
  approved listings.
- Buy Now opens a shipping modal → `POST /orders` → redirect to the
  returned Stripe `checkoutUrl`. Success page verifies server-side (see
  above); cancelled page offers retry on the same order.
- Reviews: order-detail page allows rating 1–5 + comment only when
  `delivered`; seller pages and listing details display reviews;
  `/dashboard/user/reviews` manages own reviews.

## Environment variables (frontend)

| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | yes (dev default `http://localhost:5000`) | API origin; `/api` is appended if missing |
| `NEXT_PUBLIC_AUTH_URL` | recommended | Better Auth origin (defaults to the API URL) |
| `NEXT_PUBLIC_FRONTEND_URL` | optional | Absolute post-OAuth return origin; defaults to `http://localhost:3000`. Must be in the backend's `TRUSTED_ORIGINS` |

All are `NEXT_PUBLIC_*` (browser-visible by design — never put secrets
here; Stripe/ImgBB/Gemini keys are backend-only).

## Local development commands

```bash
cd web
npm install
cp .env.example .env.local   # adjust URLs for your ports
npm run dev                  # http://localhost:3000
npm run lint
npx tsc --noEmit
npm run build && npm start   # production
```
