
# Bechedaw Web (`web/`)

Next.js **16.5.3** (App Router) + React **19.3.1** + TypeScript +
Tailwind CSS **v4** storefront and dashboards for Bechedaw.com.

Full documentation:
- [Frontend Reference](../FRONTEND_REFERENCE.md) — routes, auth/session handling and upload component.
- [Backend API Reference](../BACKEND_API_REFERENCE.md) — API documentation.

> **Tailwind v4 note:** Styles use `@import "tailwindcss"` in
> `app/globals.css`, compiled by `@tailwindcss/postcss`
> (`postcss.config.mjs`). There is no Tailwind v3 config. If the site
> ever renders unstyled, check this PostCSS wiring first.

## Installation & Development

```bash
cd web
npm install
cp .env.example .env.local
npm run dev
```

Development server: `http://localhost:3000`

## Environment Variables

| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Yes | API origin, e.g. `http://localhost:5000` (`/api` appended automatically). |
| `NEXT_PUBLIC_AUTH_URL` | Recommended | Better Auth origin; defaults to the API URL. |
| `NEXT_PUBLIC_FRONTEND_URL` | Optional | Absolute frontend origin used as the post-Google-OAuth return URL; defaults to `http://localhost:3000`. Must be in the backend's `TRUSTED_ORIGINS`. |

All `NEXT_PUBLIC_` variables are browser-visible by design. Never put
private credentials or secret keys in frontend environment variables.

SSLCOMMERZ merchant credentials, ImgBB API keys and Gemini API keys
must remain in the backend environment only. The frontend communicates
with the backend and must never receive payment gateway passwords.

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | TypeScript check |
| `npm run build` | Production build |
| `npm start` | Serve the production build |

## Main Routes

### Public Routes

- `/`
- `/listings`
- `/listings/[id]`
- `/categories`
- `/about`
- `/contact`
- `/terms`
- `/login`
- `/register`
- `/become-seller`
- `/payment/success`
- `/payment/cancelled`
- `/unauthorized`
- 404 page

### Dashboards

All dashboard routes are protected by frontend route guards.
The backend independently enforces authentication and authorization.

**Buyer — `/dashboard/user/*`**
- Overview and statistics
- Orders and order details
- Wishlist
- Reviews
- Profile
- Seller application

**Seller — `/dashboard/seller/*`**
- Overview
- Listing management (CRUD)
- Sales and received orders
- Purchases
- Profile

**Admin — `/dashboard/admin/*`**
- Users
- Seller applications
- Listings and moderation
- Categories
- Orders
- Payment transactions
- Reviews
- Analytics

## Authentication & Backend Connection

- Better Auth React client (`lib/auth-client.ts`) with JWT support.
- Session cookies and JWT bearer authentication through the centralized
  API client in `lib/api.ts`.
- `components/AuthProvider.tsx` loads the backend profile
  (`GET /api/users/me`) and avoids clearing the session on temporary API
  errors, so refreshing pages and returning from external checkout do
  not unnecessarily sign users out.
- Login and registration support Google authentication through Better
  Auth. Google sign-up creates a buyer account by default.
- Listing and profile images upload through the backend
  (`POST /api/uploads/image`) to ImgBB using
  `components/ImageUpload.tsx`. The component supports preview,
  progress and image removal.

## Payment Integration — SSLCOMMERZ

Bechedaw uses SSLCOMMERZ hosted checkout for marketplace order payments.

Payment flow:

1. The buyer opens an approved listing and enters the shipping details.
2. The frontend sends the listing ID and shipping information to
   `POST /api/orders`.
3. The backend retrieves the actual listing price from MongoDB and
   creates or reuses the buyer's pending order.
4. The backend creates an SSLCOMMERZ checkout session.
5. The buyer is redirected to the SSLCOMMERZ hosted payment page.
6. SSLCOMMERZ sends the buyer back to the backend success, fail or
   cancel callback.
7. The backend validates successful transactions directly through
   the SSLCOMMERZ Validation API.
8. The IPN endpoint also performs server-side transaction validation.
9. The order is marked paid and confirmed only after successful
   server-side validation.
10. The frontend checks payment status through the authenticated
    `GET /api/payments/status/:orderId` endpoint.

Important payment rules:

- Never trust a frontend success message as proof of payment.
- The frontend does not determine the amount charged.
- The order amount is calculated from the database listing price.
- The backend verifies transaction ID, amount and currency.
- Failed or cancelled attempts do not automatically mean the buyer
  has successfully paid.
- Duplicate order creation is avoided by reusing eligible pending
  orders.
- Payment credentials are stored only in backend environment variables.

## Image Uploads

Listing and profile images are uploaded through the backend image
upload endpoint.

The frontend receives the uploaded image URLs and stores them through
the appropriate marketplace APIs.

## AI Shopping Assistant

The Bechedaw AI Assistant helps buyers discover marketplace listings.

Features include:

- Natural language product search
- Budget-based matching
- Location-based matching
- Real listing information from MongoDB
- Marketplace FAQs about buying, selling, payments and delivery
- Gemini-powered responses when the service is available
- Fallback responses when Gemini is unavailable

The assistant only recommends listings retrieved from the marketplace
database. It must not invent products, prices or availability.

## Deployment

Set the frontend environment variables in the deployment platform:

- `NEXT_PUBLIC_API_URL` — deployed API or configured frontend API proxy.
- `NEXT_PUBLIC_AUTH_URL` — Better Auth API origin or configured proxy.
- `NEXT_PUBLIC_FRONTEND_URL` — deployed frontend origin.

For Vercel deployment, ensure the frontend API rewrite points to the
correct backend API.

The backend's `FRONTEND_URL` and `TRUSTED_ORIGINS` must include the
frontend origin for CORS and Better Auth redirects.

The backend must separately configure its server-side SSLCOMMERZ,
ImgBB and Gemini credentials.

For production deployment:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

Deploy only after the checks pass and the backend payment callback,
IPN and sandbox checkout configuration have been verified.
