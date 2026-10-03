# NEEYAH Muse

Premium fashion storefront built with Next.js App Router, MongoDB, a persistent cart, protected admin tools, and Paystack-hosted checkout in Nigerian naira (NGN).

## Local setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and configure a reachable MongoDB database, a unique `NEXTAUTH_SECRET`, and a Paystack **test** secret key (`sk_test_…`).
3. Seed the category/catalog starter data with `npm run seed`. The sample product prices are NGN and can be changed in Admin → Products.
4. Start with `npm run dev` and open `http://localhost:3000`.

Products appear in the hero and category listings when they are active, in stock, and have at least one direct image URL. Pinterest image URLs must be direct `https://i.pinimg.com/...` image URLs rather than `pin.it` share/board links. Admin product prices are entered as whole naira amounts.

## Provision an administrator

Customer signup cannot assign an administrator role. The recommended first-admin setup is still `npm run create-admin`: set `BOOTSTRAP_ADMIN_EMAIL`, `BOOTSTRAP_ADMIN_PASSWORD` (at least 16 characters), and optionally `BOOTSTRAP_ADMIN_NAME` in the private environment, then unset those bootstrap variables immediately after creation.

An optional self-enrollment screen is available at `/auth/signup?mode=admin`, but it is disabled unless the server has `ADMIN_REGISTRATION_ENABLED=true` and a random `ADMIN_SECRET_KEY` with at least 32 characters. Set `ADMIN_ALERT_EMAIL` to the root administrator's notification address. Keep all three values in private environment/hosting secrets; never use a `NEXT_PUBLIC_` prefix or put the key in a client-side config. Disable admin registration again after the authorized enrollment window. Successful accounts are written to the separate `admins` collection, and authentication derives admin status from that collection.

## Paystack test mode

The backend rejects non-test Paystack secret keys. Configure Paystack’s webhook URL as `https://<your-domain>/api/webhooks/paystack` and subscribe to `charge.success` and `charge.failed`. The callback is `/api/payments/paystack/callback`. Use Paystack test cards/bank channels while validating checkout; no live payments are enabled by this code path.

Order totals, product names and current stock are fetched from MongoDB by the order API. The backend verifies Paystack reference, status, NGN currency, exact amount and customer email before confirming an order. Admin fulfillment actions are restricted to paid orders; shipment details can be added in Admin → Orders.

## Customer accounts, tracking, and email

Public registration always creates a customer account. Admins are provisioned separately with `npm run create-admin`; never expose an admin role selector or passkey in public signup. Signed-in customers can view their account order history at `/account`. Orders created while signed in are attached to that account. Guest checkout remains available; the order API issues an order-scoped `HttpOnly` tracking cookie and stores only its SHA-256 hash, so an order ID by itself does not reveal tracking details.

Checkout requires an authenticated account. Guests can browse and add products to the persistent browser cart; opening checkout redirects to the customer-only signup/sign-in experience and returns the signed-in customer to `/checkout`. The order API enforces the same authentication requirement independently. Sign-in and signup use MongoDB-backed request throttling, and JSON mutations reject explicit cross-origin requests.

Order fulfillment moves forward through Pending → Processing → Shipped → Out for delivery → Delivered. Admin APIs enforce payment and transition rules. Tracking details are required before shipment status can advance. Customers can open their order page to see the latest status and contact support with the order reference.

Transactional email supports Resend's server-side HTTP API or SMTP. For Gmail SMTP, configure `EMAIL_FROM`, `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_USER`, and a Google App Password in `SMTP_APP_PASSWORD`; the App Password is not the normal Google account password. Gmail requires account 2-Step Verification and may require an allowed sender/Workspace policy. Alternatively set `RESEND_API_KEY` with a sender domain verified by Resend. `sendWelcomeEmail()` runs after customer registration; `sendOrderStatusEmail()` runs after Paystack confirms payment (Processing confirmation) and after an admin successfully changes fulfillment status. Email provider failures are logged and do not roll back account creation, payment, or fulfillment. No email can be sent until SMTP credentials or a Resend API key are configured.

## Before deployment

- Set a production MongoDB URI and database name; the app intentionally fails rather than storing production data in volatile memory.
- Set a production `NEXTAUTH_URL` and a long random `NEXTAUTH_SECRET`.
- Configure a Paystack test secret key and the webhook URL above; keep the secret only in the hosting provider’s environment settings.
- Run `npm run lint`, `npx vitest run`, and `npm run build`.
- Seed only the intended catalog. Review and set every product’s actual NGN price, direct image URL, stock and category in the admin panel.
- Verify a successful test payment, a failed payment, callback/webhook reconciliation, admin order tracking and inventory deduction before accepting any real payments.

## Project checks

- `npm run lint` — ESLint
- `npx vitest run` — unit tests
- `npm run build` — production build and type check