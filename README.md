# NEEYAH Muse — E-Commerce Platform

A live e-commerce platform for modest fashion (abayas, jalabs, hijabs, jewellery) in Nigeria, built security-first: role-based access control, a gated admin flow, and payment-confirmed order tracking.

**Live:** https://neeyah-muse-ldg6.vercel.app/

## Stack
Next.js · TypeScript · React · Tailwind CSS · Paystack · Vercel

## Features
- Product catalogue by collection with product detail pages
- Cart and Paystack checkout; order state tied to **confirmed payment status**, not just checkout initiation
- Separate customer and admin flows
- Admin dashboard: inventory, pricing, sales and low-stock reporting, order management

## Security design
- **Role-based access control (RBAC):** admin-only routes and APIs for inventory, pricing and analytics
- **Gated admin registration:** creating an admin account requires a secret key held only in server environment variables — never in code
- **Payment integrity:** orders are only marked paid after Paystack payment confirmation; secret keys are read from environment variables, never committed
- Tested against OWASP Top 10 risks before release

## Run locally
npm install, copy .env.example to .env.local with your own Paystack test keys, then npm run dev.

## Author
Munirudeen Abdulrasak — Application Security Engineer & Full-Stack Developer
Portfolio: https://cybmanager-portfolio.vercel.app · GitHub: https://github.com/Manager30
