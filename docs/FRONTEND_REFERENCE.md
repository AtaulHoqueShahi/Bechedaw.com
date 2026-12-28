
# Bechedaw Frontend Reference

The storefront and dashboards live in `web/` — Next.js **16.5.3** (App
Router), React **19.3.1**, TypeScript, Tailwind CSS **v4** (via
`@tailwindcss/postcss`; see `postcss.config.mjs` — there is no Tailwind
v3 config), Framer Motion, Lucide icons and Sonner toasts.

This document describes the frontend routes, components, authentication,
marketplace interactions and payment flow.

## Architecture

```text
web/
  app/            App Router pages (see route map below)
  components/     Navbar, Footer, ListingCard, AssistantChat, DashboardShell,
                  RouteGuard, AuthProvider, NotificationsBell, ListingForm,
                  ProfileForm, ImageUpload, BecomeSeller, UI primitives
  lib/            api.ts (fetch client), auth-client.ts (Better Auth client),
                  types.ts, format.ts, utils.ts
  next.config.ts  remote image patterns
  postcss.config.mjs
```

`app/layout.tsx` sets fonts (Sora display + Inter), imports
`globals.css`, and wraps the app in `AuthProvider`, `Navbar`, `Footer`,
floating `AssistantChat` and Sonner `Toaster`.

### Authentication & session handling

- `lib/auth-client.ts` — Better Auth React client (`jwtClient` plugin),
  base URL from `NEXT_PUBLIC_AUTH_URL` (fallback
  `NEXT_PUBLIC_API_URL`), cookies always included.
- `components/AuthProvider.tsx` — uses `useSession()` from Better Auth,
  then loads the full profile from `GET /api/users/me`. A transient API
  failure never clears the session: it falls back to the Better Auth
  session profile and keeps the user signed in. Context exposes
  `{ user, loading, refresh, logout }`.
- `lib/api.ts` — centralized fetch client: base from
  `NEXT_PUBLIC_API_URL` (origin; `/api` appended when missing), sends
  the session cookie and a JWT bearer (`authClient.token()`) when
  available; throws `ApiError` with the server message and does not
  automatically log the user out on request failures.
- `components/RouteGuard.tsx` — client-side guard with a loading spinner
  and `/unauthorized` redirects. Actual authorization is enforced by
  the backend.

### Google login / registration

Login (`app/login/page.tsx`) and Register (`app/register/page.tsx`)
include a **Continue with Google** button.

```ts
await signIn.social({
  provider: "google",
  callbackURL: `${FRONTEND_ORIGIN}/`,
});
```

The callback URL must be an absolute frontend origin. A relative `/`
can resolve against the API origin and return the user to the backend
instead of the frontend.

Google's redirect URI (backend callback) stays:

`{BETTER_AUTH_URL}/api/auth/callback/google`

Google sign-up creates a normal buyer account by default through the
backend. Both forms also support email/password authentication with
loading and error states.

## Route map (actual `page.tsx` files)

### Public

| Route | Purpose |
|---|---|
| `/` | Homepage: hero, popular categories, featured listings, How It Works, Why Bechedaw and seller CTA |
| `/listings` | Browse: URL-synced search, filters, sorting and pagination |
| `/listings/[id]` | Listing details: gallery, seller card, reviews, wishlist and Buy Now → shipping modal → SSLCOMMERZ checkout |
| `/categories` | Category cards with live counts |
| `/about`, `/contact`, `/terms` | Static content pages |
| `/login`, `/register` | Email/password and Google authentication |
| `/become-seller` | Seller application form and application status |
| `/unauthorized`, `not-found` | Access denied and 404 pages |
| `/payment/success` | Reads `orderId`, checks payment status through the backend and displays paid, pending or failed states |
| `/payment/cancelled` | Explains failed/cancelled checkout, checks order status and provides retry when eligible |

### Buyer dashboard (`/dashboard/user`)

Buyer dashboard pages include:

- `/dashboard/user` — overview, orders, spending, wishlist and recent activity.
- `/dashboard/user/orders` — order list.
- `/dashboard/user/orders/[id]` — order timeline, delivery confirmation,
  review form, receipt download and payment retry.
- `/dashboard/user/wishlist` — saved listings.
- `/dashboard/user/reviews` — reviews.
- `/dashboard/user/become-seller` — seller application.
- `/dashboard/user/profile` — profile management.

### Seller dashboard (`/dashboard/seller`)

Approved sellers can access:

- Overview: listings by status, revenue, pending shipments and recent orders.
- `/listings` — listing management.
- `/listings/create` — create listing.
- `/listings/[id]/edit` — edit listing.
- `/sales` — received orders and shipment management.
- `/purchases` — purchases.
- `/profile` — business profile fields.

Pending sellers see an application-status screen until approval.

### Admin dashboard (`/dashboard/admin`)

Admin pages include:

- Overview: platform analytics and monthly trends.
- `/users` — search, ban/unban and user role management.
- `/sellers` — seller applications, approval/rejection and account status.
- `/listings` — listing moderation and featuring.
- `/categories` — category CRUD.
- `/orders` — order management.
- `/transactions` — payment transaction records.
- `/reviews` — review moderation.
- `/profile` — admin profile.

`/dashboard` redirects according to the authenticated user's role.

## Key components

- **Navbar** — logo, section links, product search, role-aware dashboard
  links, profile dropdown, logout and mobile navigation.
- **Footer** — brand description, quick links, contact information and
  social links.
- **ListingCard** — listing image, condition badge, price, category,
  location and wishlist action.
- **ListingForm** — listing create/edit form with validation and image
  upload support.
- **ProfileForm** — name, phone, address and profile image. Seller mode
  includes business fields.
- **ImageUpload** — file picker (JPEG/PNG/WebP/GIF, maximum 5 MB client
  check), preview grid, remove buttons and per-file progress. Uploads
  use credentials and bearer authentication.
- **AssistantChat** — floating Bechedaw Assistant. Sends natural
  language requests to `POST /api/ai-assistant/chat` and renders
  responses with clickable marketplace listing cards.
- **DashboardShell / NotificationsBell** — dashboard sidebar and
  notification dropdown with unread badge and read actions.
- **BecomeSeller** — seller application form with business details and
  NID reference text. Identity documents are not uploaded to ImgBB.
- **UI primitives** — badges, skeleton cards, empty states, stat cards,
  button/input classes and confirmation controls.

## Search & filtering (Browse page)

Search and filtering state is stored in the URL using:

- `search`
- `category`
- `condition`
- `location`
- `minPrice`
- `maxPrice`
- `sort`
- `page`

The page uses `useSearchParams`; changes call `router.replace()` and
the backend performs the MongoDB query.

Supported sorting includes newest, price ascending, price descending
and most popular (views).

Pagination uses backend metadata such as total records and total pages.
Wishlist hearts reflect the authenticated user's saved listing IDs.

## Wishlist, orders and reviews (frontend behavior)

- Wishlist buttons call `POST/DELETE /users/me/wishlist/:id`.
  The `/api/wishlist` aliases are equivalent.
- Buy Now opens the shipping modal and submits the listing ID and
  shipping information to `POST /orders`.
- The backend calculates the order amount from the database listing
  price and creates or reuses an eligible pending order.
- The backend creates an SSLCOMMERZ checkout session and returns a
  `checkoutUrl`.
- The frontend redirects the buyer to the returned hosted checkout URL.
- The payment success page reads `orderId` and checks
  `GET /payments/status/:orderId`.
- The cancelled page checks the current payment status and offers a
  retry when the order is eligible.
- Reviews: the order detail page allows a rating from 1–5 and a comment
  only when the order is delivered. Seller pages and listing details
  display reviews. `/dashboard/user/reviews` manages the buyer's reviews.

## Payment integration — SSLCOMMERZ

Bechedaw uses SSLCOMMERZ hosted checkout for marketplace order payments.

### Checkout flow

1. The buyer selects a listing and enters shipping information.
2. The frontend submits the order request to `POST /api/orders`.
3. The backend retrieves the listing price from MongoDB.
4. The backend creates or reuses an eligible pending order.
5. The backend creates an SSLCOMMERZ payment session.
6. The frontend redirects the buyer to the hosted checkout page.
7. SSLCOMMERZ redirects the buyer to the backend success, fail or cancel
   callback.
8. The backend validates successful transactions using the
   SSLCOMMERZ Validation API.
9. The backend IPN endpoint independently validates payment
   notifications.
10. The frontend checks the order's current payment state through
    `GET /api/payments/status/:orderId`.

### Payment safety

- A frontend redirect alone is never proof of payment.
- The backend validates the transaction with the payment provider.
- The backend checks the transaction ID, amount and currency.
- The order amount is calculated from the database, not trusted from
  the browser.
- Failed and cancelled attempts must not be treated as paid.
- A payment retry should use the existing eligible order instead of
  creating unnecessary duplicate orders.
- SSLCOMMERZ merchant credentials must remain on the backend.
- The frontend must never receive the SSLCOMMERZ store password or
  other private gateway credentials.

### Payment status

The frontend reads payment status from the backend. Possible states
include unpaid, pending, paid and failed.

A pending state means payment has not yet been confirmed by the
backend. The buyer should not be shown a successful payment state
until server-side validation confirms it.

## Image uploads

Listing and profile images are uploaded through:

`POST /api/uploads/image`

The frontend sends a `multipart/form-data` request with the `image`
field. The backend handles the ImgBB upload and returns the uploaded
image URL.

The ImgBB API key stays on the backend and is never exposed to the
browser.

## AI Shopping Assistant

The Bechedaw Assistant helps buyers discover marketplace listings.

Features include:

- Natural language product search.
- Budget-based matching.
- Location-based matching.
- Real listing information from MongoDB.
- Marketplace FAQs about buying, selling, payment and delivery.
- Gemini-powered responses when the service is available.
- Fallback responses when Gemini is unavailable.

The assistant should use actual marketplace listing data and must not
invent product names, prices or availability.

## Environment variables (frontend)

| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Yes (development default `http://localhost:5000`) | API origin; `/api` is appended if missing |
| `NEXT_PUBLIC_AUTH_URL` | Recommended | Better Auth origin; defaults to the API URL |
| `NEXT_PUBLIC_FRONTEND_URL` | Optional | Absolute post-OAuth return origin; defaults to `http://localhost:3000`. Must be in the backend's `TRUSTED_ORIGINS` |

All `NEXT_PUBLIC_*` variables are browser-visible by design.
Never put private credentials or secret keys in frontend environment
variables.

SSLCOMMERZ, ImgBB and Gemini credentials belong only in the backend
environment.

## Local development commands

```bash
cd web
npm install
cp .env.example .env.local
npm run dev
npm run lint
npx tsc --noEmit
npm run build
npm start
```

Development server:

`http://localhost:3000`

## Deployment

Set the frontend environment variables in the deployment platform:

- `NEXT_PUBLIC_API_URL` — deployed backend API origin.
- `NEXT_PUBLIC_AUTH_URL` — Better Auth API origin.
- `NEXT_PUBLIC_FRONTEND_URL` — deployed frontend origin.

For Vercel deployment, ensure the frontend API configuration points to
the correct backend.

The backend's `FRONTEND_URL` and `TRUSTED_ORIGINS` must include the
frontend origin for CORS and Better Auth redirects.

The backend must separately configure its SSLCOMMERZ, ImgBB and Gemini
environment variables.

Before treating payment integration as ready, verify the complete
SSLCOMMERZ Sandbox flow, including checkout creation, success/fail/
cancel callbacks, IPN validation and the frontend payment status page.
