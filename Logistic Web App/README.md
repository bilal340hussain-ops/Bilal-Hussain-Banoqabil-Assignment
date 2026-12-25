# RAASTA — Logistics Control Platform

RAASTA is a Pakistan-focused logistics startup prototype built with React, Vite, Tailwind CSS and Supabase. It gives customers clear booking, tracking and support workflows while giving operations admins secure shipment management tools.

## Product vision and USP

RAASTA combines transparent demo pricing, recipient delivery preferences, append-only shipment activity, failed-attempt reasons, COD visibility and trackable support in one understandable customer-control experience. It does not claim to be a live courier network.

## Implemented scope

### P0 assignment requirements
- Landing page, public tracking and 404 route
- Supabase email/password registration, login, logout and session restoration
- Customer/admin route protection
- Customer shipment booking with server-authoritative demo pricing
- Unique `RST-######` tracking IDs
- Own-shipment filtering/search and Pending-only cancellation
- Public tracking timeline with private-data masking
- Admin metrics, all-shipment management, status note and deletion
- Responsive mobile-first UI

### P1 differentiation workflows
- Recipient delivery change request and admin review
- Failed delivery attempt with mandatory reason
- Append-only shipment events
- Customer support tickets and admin resolution
- COD ledger with expected, collected and settlement states
- Demo/simulated features are clearly labelled

## Technology

- React 19 + Vite
- JavaScript / JSX
- React Router DOM
- Tailwind CSS
- Context API + `useReducer`
- Supabase Auth + PostgreSQL + RLS
- Lucide icons
- Vercel SPA deployment configuration

## Architecture

- `src/context/AuthContext.jsx` — required `useAuth()` and reducer actions
- `src/context/ShipmentContext.jsx` — required `useShipments()` and reducer actions
- `src/services/shipmentService.js` — Supabase operations
- `src/lib/supabase.js` — public browser client
- `src/pages/*` — public, customer and admin workflows
- `supabase/migrations/001_raasta.sql` — schema, functions and RLS
- `supabase/seed.sql` — fictional demo records after auth accounts exist

## Supabase setup

1. Create a Supabase project.
2. In Authentication → Providers, enable Email/Password.
3. Apply `supabase/migrations/001_raasta.sql` in the Supabase SQL Editor.
4. Create two Auth users in Supabase Dashboard:
   - `customer@raasta.demo`
   - `admin@raasta.demo`
5. Set the admin role securely with:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'admin@raasta.demo');
```

6. Run `supabase/seed.sql` to add fictional shipments, attempts, tickets and COD records.
7. Copy `.env.example` to `.env.local` and add only the public project URL and anon/publishable key.

Never add a Supabase `service_role` key to frontend code or a `VITE_` variable.

## Demo credentials

The repository intentionally does not contain a fabricated password. The demo account emails are:

- Customer: `customer@raasta.demo`
- Admin: `admin@raasta.demo`

Create them in Supabase Auth, choose strong passwords during setup, and keep those passwords private. The README is not a password vault.

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Then open the Vite URL printed in the terminal.

## Validation

```bash
npm run lint
npm run build
```

## RLS test matrix

| Test | Expected |
|---|---|
| Customer A reads own shipment | Allowed |
| Customer A reads Customer B shipment | Denied |
| Customer A changes status or role | Denied |
| Customer A cancels Pending own shipment | Allowed |
| Customer A cancels In Transit shipment | Denied |
| Admin reads/updates all shipment records | Allowed |
| Anonymous direct shipment-table query | Denied |
| Anonymous `public_track()` query | Safe fields only |

The public tracking RPC returns tracking ID, status, cities, service, booking date and public-safe event notes. It never returns phone, address, email, COD, declared value or internal notes.

## Deployment

1. Push this project to GitHub.
2. Import the repository into Vercel.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. Add the Vercel domain to Supabase Auth Site URL and Redirect URLs.
5. Deploy. `vercel.json` rewrites SPA routes to `index.html`.

The live deployment URL should be added here after deployment.

## Screenshots

After deployment, save the following images in `docs/screenshots/` and link them here:

- `home.png` — landing page and quick tracking
- `dashboard.png` — customer shipment list
- `tracking.png` — public tracking timeline
- `admin.png` — operations dashboard

## Known limitations

- No live rider fleet, GPS, warehouse, SMS, WhatsApp or payment gateway.
- Demo pricing is not a commercial rate card.
- COD ledger is demonstration data, not real money movement.
- OTP, notifications and delivery preferences are prototype workflows.
- Real commercial use requires verified business authorization, production security review, provider integrations and operational agreements.

## Folder structure

```text
src/
  app/          routing and access guards
  components/   layout and reusable UI
  context/      AuthContext and ShipmentContext
  lib/          Supabase browser client
  pages/        public, customer and admin pages
  services/     database operations
  utils/        pricing and formatting
supabase/
  migrations/   reproducible database schema and RLS
  seed.sql      fictional demo records
```
