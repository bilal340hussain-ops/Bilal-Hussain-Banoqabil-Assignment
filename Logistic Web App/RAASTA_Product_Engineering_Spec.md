# RAASTA — Product & Engineering Specification
**Version:** 1.0  
**Project type:** Bano Qabil React JS Development Assignment — Logistics Startup Web App  
**Product tagline:** Every parcel. Every update. Complete control.  
**Document purpose:** Single source of truth for product planning, UI/UX design, implementation, testing, and README.

---

## 1. Executive Summary

RAASTA is a proposed Pakistan-focused logistics and parcel-delivery web application for individual senders, online sellers, small businesses, recipients, and operations admins.

The product is not intended to be a clone of Daraz, TCS, or Leopards. Its proposed differentiation is to bring **delivery control, transparent shipment pricing, verifiable delivery attempts, COD visibility, returns handling, and complaint tracking** into one understandable experience.

### Product vision
Make sending and receiving parcels more predictable by giving customers and sellers clear information and useful controls at each stage of delivery.

### Core promise
- Customers can book, track, reschedule, and raise an issue about a shipment.
- Recipients can confirm availability and choose from allowed delivery options.
- Sellers can monitor shipments, COD collections, returns, and settlement records.
- Admins can manage shipments, record delivery attempts, resolve tickets, and maintain operational visibility.

### Important positioning note
The features in this document are RAASTA's proposed product strategy. Do not claim that every competitor lacks these features. Major providers already offer various combinations of tracking, pickup, COD, seller portals, and returns. RAASTA's proposed advantage is the integrated, transparent workflow and the quality of execution.

---

## 2. Assignment Requirements — Mandatory Compliance

The supplied Bano Qabil PDF (3 pages) is the authority for assignment requirements.

### Required stack
- React + Vite + JavaScript
- `react-router-dom`
- Context API + `useReducer`
- Tailwind CSS; mobile responsive
- Persistence/auth choice: **Supabase (selected)** — Supabase Auth + PostgreSQL + Row Level Security (RLS). Do not implement localStorage as the primary database/auth solution.

### Required contexts
**AuthContext.jsx**, exporting `useAuth()`:
- State: `user`, `isAuthenticated`, `isLoading`, `error`
- Reducer actions: `LOGIN_START`, `LOGIN_SUCCESS`, `LOGIN_FAILURE`, `LOGOUT`

**ShipmentContext.jsx**, exporting `useShipments()`:
- State: `shipments`, `filterStatus`, `searchQuery`, `isLoading`
- Reducer actions: `SET_SHIPMENTS`, `ADD_SHIPMENT`, `UPDATE_STATUS`, `CANCEL_SHIPMENT`, `DELETE_SHIPMENT`, `SET_FILTER`

No prop drilling for global authentication or shipment state.

### Required routes and access rules
| Route | Access | Required behaviour |
|---|---|---|
| `/` | Public | Landing page, hero, services, quick tracking |
| `/track` | Public | Enter tracking ID |
| `/track/:trackingId` | Public | Shipment progress timeline; hide private information |
| `/login` | Guest only | Logged-in customer → `/dashboard`; admin → `/admin` |
| `/register` | Guest only | New accounts default to `customer` |
| `/dashboard` | Authenticated | Customer dashboard; admin may also access |
| `/dashboard/new` | Admin only | Create shipment on behalf of a customer / operations workflow |
| `/admin` | Admin only | Admin overview and shipment management |
| `*` | Public fallback | 404 page with Home link |

**Route rule clarification:** The assignment's route table says `/dashboard/new` is admin-only. Preserve that rule even if the customer-facing booking form is presented inside `/dashboard`.

### Required customer features
- Register, login, logout, persist session after refresh.
- Book shipment with sender, receiver, weight, category, Standard/Express.
- Calculate price based on weight and service type.
- Generate unique tracking ID (example format `RST-482910`).
- View only own shipments.
- Filter by status.
- Cancel only while status is `Pending`.

### Required public tracking
- Status sequence: `Pending → Picked Up → In Transit → Out for Delivery → Delivered`.
- Visual progress bar/timeline.
- Never expose customer email or full phone number publicly.

### Required admin features
- Summary cards: Total, Pending, In Transit, Delivered, Revenue.
- View all users' shipments.
- Update shipment status with a short note.
- Delete shipment records.

### Submission requirements
- GitHub repository with clean code and complete README.
- README: Product Vision & USP, selected database/persistence option, setup steps, screenshots, demo admin and customer credentials.
- Live deployment on Vercel or Netlify.

---

## 3. Product Strategy

### 3.1 Target users
1. **Individual sender:** sends documents, gifts, or personal parcels.
2. **Online seller / SME:** ships customer orders and needs COD and return visibility.
3. **Recipient:** wants to know when a parcel will arrive and control delivery availability.
4. **Operations admin:** manages bookings, parcel movement, failed attempts, customer issues, and COD records.

### 3.2 User problems RAASTA aims to solve
- Unclear total price before booking.
- Recipient is not available when the rider arrives.
- Customer cannot easily request a suitable delivery time.
- A failed delivery status may be difficult for a sender to understand or verify.
- Sellers need a clear view of COD collected, pending, and settled.
- Complaints and damage/loss claims need a trackable resolution process.
- Returns should be visible as a process, not merely a confusing status.

### 3.3 Proposed differentiators
**A. Delivery Control**
- Recipient availability confirmation.
- Delivery preference: morning / afternoon / evening (prototype preference only).
- Request a new delivery date from eligible shipment states.
- Delivery instructions field (e.g., call on arrival; do not expose publicly).

**B. Verified Delivery Attempts**
- Every attempt stores timestamp, outcome, and an admin note.
- Standardized outcomes: recipient unavailable, address issue, recipient requested reschedule, other.
- Admin must enter a reason for a failed attempt.
- Public tracking shows a safe summary, not private rider or recipient details.
- OTP handover is represented as a prototype verification state; do not implement real SMS OTP without a trusted backend/provider.

**C. Transparent Pricing**
- Show base fee, weight fee, service surcharge, optional COD fee, and total before confirmation.
- Explain that displayed rates are demo rates until the business has a real negotiated rate card.
- No hidden or surprise fee in the UI.

**D. Seller Control Center**
- COD expected, collected, pending settlement, settled.
- Shipment-level COD ledger entries.
- Return-to-origin (RTO) visibility.
- Export CSV can be a later enhancement; for MVP, a readable ledger table is sufficient.

**E. Issue Resolution**
- Ticket ID, category, shipment link, description, status, created date, and admin response.
- Ticket statuses: Open, In Review, Resolved, Rejected.
- Clear status and latest update shown to customer.

### 3.4 Product principles
- Trust over flashy features.
- Show the next action clearly.
- Never expose private data on public tracking.
- Avoid fake “live GPS” claims. Supabase stores application data but does not itself provide physical courier GPS, riders, parcel scanning, or delivery operations.
- Make mobile booking and tracking fast and readable.
- Use realistic seeded demo data and label simulated features.

---

## 4. MVP Scope and Priorities

### P0 — Must build for assignment
- Landing page and navigation.
- Customer registration/login/logout.
- Role-aware protected routes.
- Customer dashboard and shipment booking.
- Price calculator and tracking ID generator.
- Customer's own shipment list and status filters.
- Public tracking page and timeline.
- Admin dashboard with required summary metrics.
- Admin shipment list, status update with note, delete.
- Responsive UI.
- README, screenshots, demo accounts, deployment.

### P1 — RAASTA differentiation (build after P0 works)
- Recipient delivery preference / reschedule request.
- Shipment activity history.
- Delivery attempt records with mandatory reason.
- COD ledger for seller/admin.
- Complaint ticket creation and admin resolution.
- Multi-parcel tracking search (up to 5 IDs in the prototype).
- Address notes and pickup scheduling UI.

### P2 — Optional polish
- CSV export.
- Saved sender/receiver addresses.
- Shipment label / printable receipt.
- Notification center with in-app simulated notifications.
- Seller analytics charts.
- Dark mode.
- Urdu/English interface toggle.

### Explicitly out of scope for this student MVP
- Real courier fleet, riders, hubs, warehouses, or physical delivery.
- Real-time GPS tracking.
- Actual SMS/WhatsApp sending.
- Real payment gateway or bank transfers.
- Real COD advances or financial lending.
- Production-grade identity verification.
- Live integrations with TCS, Leopards, Daraz, PostEx, or other providers.
- Claims of guaranteed delivery times.

Build UI prototypes for selected workflows, but label them as demo/simulated.

---

## 5. Roles and Permissions

| Capability | Guest | Customer | Admin |
|---|---:|---:|---:|
| View landing page | Yes | Yes | Yes |
| Public track by tracking ID | Yes | Yes | Yes |
| Register/login | Yes | No (already signed in) | No |
| Create own shipment | No | Yes | Yes |
| View own shipments | No | Yes | Yes |
| Cancel own Pending shipment | No | Yes | Yes |
| Request delivery reschedule | No | Yes | Yes |
| Create support ticket | No | Yes | Yes |
| View all shipments | No | No | Yes |
| Update shipment status | No | No | Yes |
| Add attempt record | No | No | Yes |
| View COD ledger | No | Own seller records only (if seller role enabled) | All |
| Resolve support tickets | No | No | Yes |
| Delete shipment | No | No | Yes |

**MVP simplification:** Registration creates `customer` users only. Admin is a seeded demo account. Never allow a public registration form to select the admin role.

---

## 6. Information Architecture and Routes

```text
/
├── /track
├── /track/:trackingId
├── /login
├── /register
├── /dashboard
│   ├── overview
│   ├── shipments
│   ├── shipments/:trackingId
│   ├── new              (customer booking page inside dashboard)
│   ├── support
│   └── account
├── /dashboard/new       (admin-only assignment route)
├── /admin
│   ├── shipments
│   ├── shipments/:trackingId
│   ├── customers
│   ├── cod-ledger
│   └── support
└── *
```

The nested route labels above describe suggested page sections. Implement them as routes or dashboard tabs as appropriate, while retaining all mandatory assignment paths.

### Suggested navigation
**Guest:** Home, Services, Track, Login, Get Started.  
**Customer:** Overview, My Shipments, Book Shipment, Support, Profile, Logout.  
**Admin:** Overview, Shipments, Customers, COD Ledger, Support Tickets, Logout.

---

## 7. Core User Journeys

### 7.1 Customer registration and login
1. User opens Register.
2. Enters name, email, phone, password, confirm password.
3. Validate required fields and password match.
4. Create a `customer` account.
5. Save account using selected persistence service.
6. Dispatch `LOGIN_SUCCESS` and navigate to `/dashboard`.
7. On refresh, restore the saved session safely.
8. Logout clears session and navigates to Home.

### 7.2 Book a shipment
1. Customer opens Book Shipment.
2. Enters sender name, phone, city, full address.
3. Enters receiver name, phone, city, full address.
4. Selects parcel category, weight, service type.
5. Optionally enters declared value, COD amount, pickup date, delivery instructions.
6. UI calculates a transparent price breakdown.
7. Customer reviews details and confirms.
8. App generates unique tracking ID.
9. Shipment is stored with `Pending` status.
10. Customer sees success confirmation, tracking ID, and receipt summary.

### 7.3 Public tracking
1. Visitor enters tracking ID on Home or `/track`.
2. App finds matching shipment.
3. Show current status, progress timeline, booking date, origin city, destination city, service type, and safe event history.
4. Hide full phone numbers, emails, exact street addresses, declared value, COD financial details, and internal admin notes.
5. Unknown ID shows a helpful “No shipment found” state.

### 7.4 Recipient delivery control
1. Customer opens shipment details.
2. If shipment is eligible, show “Request a delivery change”.
3. Customer selects a preferred delivery date/time window and optional note.
4. Save as a request with `Pending Review` state.
5. Admin sees the request and accepts/rejects it.
6. Show the outcome in shipment activity.
7. Do not imply that the rider has received a real notification.

### 7.5 Admin status update
1. Admin opens shipment management.
2. Searches by tracking ID / customer / city.
3. Opens shipment detail.
4. Selects next valid status.
5. Enters a short status note.
6. If recording a failed attempt, selects a reason.
7. Save status and append an immutable activity record.
8. Customer dashboard and public timeline reflect the update.

### 7.6 Complaint resolution
1. Customer selects a shipment and creates a ticket.
2. Selects category: Delay, Damaged Parcel, Missing Parcel, Incorrect Status, COD/Payment, Other.
3. Enters description.
4. System creates ticket ID such as `RST-TKT-1042`.
5. Admin reviews and updates ticket status with a response.
6. Customer sees latest ticket status and response.

---

## 8. Functional Requirements

### 8.1 Authentication
- Use **Supabase Auth** with email/password sign-up, sign-in, sign-out, and session restoration.
- Registration defaults to `customer`; the public registration UI must never allow choosing `admin`.
- Create or maintain a matching `profiles` row for each authenticated user.
- Admin demo account must be provisioned through a trusted setup/seed process, not by a public registration form or client-side role selector.
- Persist login using the Supabase client session mechanism; do not build a parallel localStorage password/session system.
- Show loading and error states and handle expired/invalid sessions.
- Client-side route guards are for UX only. Enforce all real permissions in PostgreSQL Row Level Security (RLS) policies.
- Never store or expose plaintext passwords. Never put a Supabase `service_role` key in frontend code or `VITE_` environment variables.
- Use the Supabase anon/publishable key in the browser with RLS enabled on every exposed table.

### 8.2 Shipment booking form
**Sender fields**
- Full name (required)
- Phone (required; validate sensible Pakistan mobile format)
- City (required)
- Address (required)
- Optional pickup instructions

**Receiver fields**
- Full name (required)
- Phone (required)
- City (required)
- Address (required)
- Optional delivery instructions

**Parcel fields**
- Category: Documents, Clothing, Electronics, Fragile, Other
- Weight in kg (required; positive number)
- Service: Standard or Express
- Optional declared value
- Optional COD amount (must be non-negative)
- Optional pickup date

**Validation**
- Required fields cannot be blank.
- Phone fields must be plausible, not necessarily verified.
- Weight must be greater than zero and within the prototype's configured limit.
- COD amount cannot be negative.
- Declared value cannot be negative.
- Show field-level errors and preserve valid entered data.

### 8.3 Demo pricing engine
Use a configurable rate card, not scattered hard-coded numbers.

Suggested demo-only formula:
```js
const baseFee = serviceType === "express" ? 350 : 200;
const includedWeight = 1;
const extraKg = Math.max(0, Math.ceil(weightKg - includedWeight));
const weightFee = extraKg * 50;
const codFee = codAmount > 0 ? 30 : 0;
const total = baseFee + weightFee + codFee;
```
Display:
- Service base fee
- Extra-weight fee
- COD handling fee (if applicable)
- Total payable
- “Demo estimate — actual commercial rates would depend on the operational rate card.”

Keep rates in `src/config/pricing.js` so they can be changed centrally.

### 8.4 Tracking ID
- Format: `RST-` plus six digits (or a collision-resistant generated suffix).
- Check existing IDs before saving.
- Do not use array index as ID.
- Use a unique internal UUID/id as the database key; tracking ID is the human-readable reference.

### 8.5 Shipment status model
Required assignment sequence:
1. Pending
2. Picked Up
3. In Transit
4. Out for Delivery
5. Delivered

Additional operational states:
- Delivery Failed
- Rescheduled
- Returned to Sender
- Cancelled

Rules:
- Customer can cancel only while Pending.
- Delivered and Cancelled are terminal states for ordinary status progression.
- Admin must add a note when updating a status.
- Delivery Failed requires a reason.
- Status updates append an event to `history`; do not overwrite the past event.
- For a classroom prototype, admin can manually update status; do not present it as automatic GPS-based tracking.

### 8.6 Public privacy
Public tracking may show:
- Tracking ID
- Current status
- Booking date
- Origin and destination city
- Service type
- Safe event timeline

Public tracking must not show:
- Customer email
- Full sender/receiver phone numbers
- Full street addresses
- Passwords or account IDs
- COD payout/settlement details
- Internal admin notes
- Private complaint descriptions

Mask phone numbers if a phone hint is needed, e.g. `03XX-***-123`.

### 8.7 Customer dashboard
- Greeting and quick action to book.
- Summary cards: Total Shipments, In Transit, Delivered, Pending.
- Recent shipments table/cards.
- Status filters and search.
- Shipment detail view.
- Cancel action only for Pending.
- Delivery change request when eligible.
- Support ticket entry point.

### 8.8 Admin dashboard
Required cards:
- Total Shipments
- Pending
- In Transit
- Delivered
- Revenue (clearly define this as demo shipping revenue, not COD parcel value)

Suggested additional metrics:
- Delivery success rate
- Failed attempts
- Open support tickets
- COD awaiting settlement

Admin tools:
- Search and filter all shipments.
- Update status with note.
- Add delivery attempt.
- Review reschedule requests.
- View COD ledger.
- Review and resolve tickets.
- Delete shipment with confirmation dialog.

### 8.9 COD ledger (P1)
Each COD record should distinguish:
- COD amount expected
- Amount collected
- Collection status
- Settlement status: Pending / Processing / Settled
- Settlement reference (demo)
- Settlement date (if settled)

Do not imply that real money is transferred. Use demo records only.

### 8.10 Support tickets (P1)
- Ticket ID
- Shipment ID / tracking ID
- Category
- Description
- Status
- Created timestamp
- Last updated timestamp
- Admin response

---

## 9. Data Model

Use consistent IDs and timestamps. Suggested structures:

### User
```js
{
  id: "usr_001",
  name: "Demo Customer",
  email: "customer@raasta.demo",
  phone: "03001234567",
  role: "customer", // customer | admin
  createdAt: "ISO_TIMESTAMP"
}
```

### Shipment
```js
{
  id: "shp_001",
  trackingId: "RST-482910",
  customerId: "usr_001",
  sender: {
    name: "Sender Name",
    phone: "03001234567",
    city: "Karachi",
    address: "Demo address"
  },
  receiver: {
    name: "Receiver Name",
    phone: "03007654321",
    city: "Lahore",
    address: "Demo address"
  },
  parcel: {
    category: "Clothing",
    weightKg: 1.5,
    serviceType: "standard",
    declaredValue: 5000
  },
  payment: {
    method: "COD",
    codAmount: 5000,
    shippingFee: 250,
    codFee: 30,
    totalShippingCharge: 280,
    codCollectionStatus: "Pending",
    settlementStatus: "Not Applicable"
  },
  status: "Pending",
  deliveryPreference: {
    preferredDate: null,
    timeWindow: null,
    requestStatus: "None",
    note: ""
  },
  history: [
    {
      id: "evt_001",
      status: "Pending",
      note: "Shipment booking created.",
      visibility: "public",
      createdAt: "ISO_TIMESTAMP",
      createdBy: "usr_001"
    }
  ],
  createdAt: "ISO_TIMESTAMP",
  updatedAt: "ISO_TIMESTAMP"
}
```

### Delivery attempt
```js
{
  id: "att_001",
  shipmentId: "shp_001",
  outcome: "Recipient Unavailable",
  reason: "Recipient requested another time",
  attemptAt: "ISO_TIMESTAMP",
  createdBy: "admin_001",
  publicSummary: "Delivery could not be completed. A new attempt can be arranged."
}
```

### Support ticket
```js
{
  id: "tkt_001",
  ticketNumber: "RST-TKT-1042",
  shipmentId: "shp_001",
  customerId: "usr_001",
  category: "Delay",
  description: "My shipment has not updated.",
  status: "Open",
  adminResponse: "",
  createdAt: "ISO_TIMESTAMP",
  updatedAt: "ISO_TIMESTAMP"
}
```

### COD ledger entry
```js
{
  id: "cod_001",
  shipmentId: "shp_001",
  sellerId: "usr_001",
  expectedAmount: 5000,
  collectedAmount: 0,
  collectionStatus: "Pending",
  settlementStatus: "Pending",
  settlementReference: null,
  settledAt: null
}
```

---

## 10. State Management Architecture

### AuthContext
File: `src/context/AuthContext.jsx`

State:
```js
{
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null
}
```
Actions:
- `LOGIN_START`
- `LOGIN_SUCCESS`
- `LOGIN_FAILURE`
- `LOGOUT`

Expose:
- `user`
- `isAuthenticated`
- `isLoading`
- `error`
- `login(credentials)`
- `register(userData)`
- `logout()`

### ShipmentContext
File: `src/context/ShipmentContext.jsx`

State:
```js
{
  shipments: [],
  filterStatus: "All",
  searchQuery: "",
  isLoading: false
}
```
Actions:
- `SET_SHIPMENTS`
- `ADD_SHIPMENT`
- `UPDATE_STATUS`
- `CANCEL_SHIPMENT`
- `DELETE_SHIPMENT`
- `SET_FILTER`
- Optional: `SET_SEARCH_QUERY`

Expose:
- `shipments`
- `filterStatus`
- `searchQuery`
- `createShipment(data)`
- `updateShipmentStatus(id, status, note)`
- `cancelShipment(id)`
- `deleteShipment(id)`
- `setFilter(status)`
- `setSearchQuery(query)`

### Additional state
For P1 features, use separate contexts or focused hooks only if complexity requires them:
- `SupportContext`
- `NotificationContext`
- `CODContext`

Do not add unnecessary global contexts for simple local form state.

---

## 11. Recommended Folder Structure

```text
src/
├── app/
│   ├── App.jsx
│   └── router.jsx
├── assets/
├── components/
│   ├── common/
│   │   ├── Button.jsx
│   │   ├── Input.jsx
│   │   ├── Modal.jsx
│   │   ├── EmptyState.jsx
│   │   ├── LoadingState.jsx
│   │   └── ConfirmDialog.jsx
│   ├── layout/
│   │   ├── Navbar.jsx
│   │   ├── Footer.jsx
│   │   ├── CustomerLayout.jsx
│   │   └── AdminLayout.jsx
│   ├── shipment/
│   │   ├── ShipmentCard.jsx
│   │   ├── ShipmentTable.jsx
│   │   ├── StatusBadge.jsx
│   │   ├── TrackingStepper.jsx
│   │   ├── PriceBreakdown.jsx
│   │   └── ShipmentForm.jsx
│   └── routes/
│       ├── PublicRoute.jsx
│       └── PrivateRoute.jsx
├── context/
│   ├── AuthContext.jsx
│   └── ShipmentContext.jsx
├── pages/
│   ├── Home.jsx
│   ├── Login.jsx
│   ├── Register.jsx
│   ├── Track.jsx
│   ├── TrackingDetails.jsx
│   ├── Dashboard.jsx
│   ├── CreateShipment.jsx
│   ├── ShipmentDetails.jsx
│   ├── Support.jsx
│   ├── AdminDashboard.jsx
│   ├── AdminShipments.jsx
│   ├── AdminSupport.jsx
│   └── NotFound.jsx
├── services/
│   ├── storageService.js
│   ├── authService.js
│   ├── shipmentService.js
│   └── seedService.js
├── config/
│   └── pricing.js
├── utils/
│   ├── priceCalculator.js
│   ├── generateTrackingId.js
│   ├── formatCurrency.js
│   ├── formatDate.js
│   └── validators.js
├── data/
│   └── demoData.js
├── hooks/
│   └── useFilteredShipments.js
├── index.css
└── main.jsx
```

Keep the folder structure understandable. It is a guide, not a reason to create empty files.

---

## 12. UI/UX Design Direction

### Brand identity
- Brand: RAASTA
- Personality: dependable, clear, modern, approachable.
- Suggested palette: deep navy, electric blue, off-white, and restrained green for success states.
- Typography: Inter or a similar readable sans-serif.
- Visual style: clean logistics SaaS, generous spacing, clear status hierarchy, simple icons.
- Avoid copying the exact visual identity of TCS, Leopards, or Daraz.

### Landing page sections
1. Navbar with logo, Track Parcel, Services, Login, Get Started.
2. Hero: “Your parcel. Your time. Your control.”
3. Quick tracking input.
4. Three core benefits: Transparent Pricing, Delivery Control, Verified Updates.
5. How it works: Book → Pickup → Track → Receive.
6. Service cards: Standard, Express, Business/COD.
7. Seller-focused feature section.
8. Trust and privacy section.
9. FAQ.
10. Footer with contact/help links (demo content clearly labelled).

### Customer dashboard
- Sidebar on desktop; drawer/bottom navigation on mobile.
- Welcome header and “Book a Shipment” primary action.
- Metric cards.
- Shipment list with tracking ID, destination, date, status, service.
- Search and status filters.
- Empty state with clear CTA.
- Shipment detail with timeline, price summary, delivery preference, support action.

### Admin dashboard
- Sidebar navigation.
- Summary metric cards.
- Shipment operations table with search/filter.
- Status update modal with note field.
- Delivery attempt form.
- Recent activity feed.
- Support ticket queue.
- COD ledger.

### Public tracking page
- Large tracking search.
- Status badge and stepper.
- Origin → destination summary.
- Timeline with date/time and public-safe notes.
- Help link if shipment is delayed.
- Never show private contact or financial information.

### Responsive requirements
- Mobile-first layout.
- No horizontal overflow at 360px width.
- Tables become cards or horizontally manageable layouts.
- Buttons and inputs have comfortable touch targets.
- Navigation remains usable on small screens.
- Forms use one column on mobile and sensible two-column groups on desktop.

---

## 13. Seed Data and Demo Accounts

Create realistic but fictional demo data:
- 1 admin
- 2–3 customer accounts
- 8–12 shipments across all statuses
- 2 failed attempts
- 3 support tickets
- 4 COD ledger entries

Suggested demo accounts:
- Admin: `admin@raasta.demo`
- Customer: `customer@raasta.demo`

Use a clearly documented demo password in the README and in the app's demo-login helper. Do not use personal or real account credentials. If passwords are hard-coded for a classroom localStorage demo, label this authentication as **prototype-only** and do not reuse these credentials elsewhere.

Seed shipments should cover:
- Pending (cancellable)
- Picked Up
- In Transit
- Out for Delivery
- Delivered
- Delivery Failed
- Returned to Sender

Use Pakistani city names for sample routes, such as Karachi, Lahore, Islamabad, Hyderabad, Faisalabad, and Multan. Addresses and phone numbers must be fictional demo values.

---

## 14. Error, Loading, and Empty States

Every major page should handle:
- Loading state
- No data / empty state
- Invalid form input
- Invalid tracking ID
- Unauthorized access
- Storage failure where practical
- Confirmation before destructive actions
- Success feedback after booking or status update

Avoid browser `alert()` for normal product interactions. Prefer reusable toast/message components and confirmation dialogs.

---

## 15. Security and Data Integrity Notes

This is a student prototype, not a production courier platform.

- Supabase Auth handles identity; PostgreSQL RLS enforces data authorization.
- Client-side route guards improve navigation but do not replace RLS/database authorization.
- Never expose private shipment data through public tracking.
- Never permit registration to create an admin.
- Validate all form inputs.
- Keep admin-only actions out of customer UI.
- Use a real backend with server-side authorization before handling real customers, real addresses, COD money, or payments.
- Do not claim OTP, WhatsApp, GPS, payment, or bank settlement is live unless a real provider and secure backend are integrated.

---

## 16. Testing and Acceptance Criteria

### Assignment acceptance checklist
- [ ] Vite React app starts without errors.
- [ ] React Router routes render correctly.
- [ ] AuthContext uses `useReducer` and exports `useAuth()`.
- [ ] ShipmentContext uses `useReducer` and exports `useShipments()`.
- [ ] No prop drilling for global auth/shipment state.
- [ ] Register creates customer role by default.
- [ ] Login and logout work.
- [ ] Session persists after refresh.
- [ ] Guest is redirected from private routes to login.
- [ ] Logged-in customer is redirected away from admin route.
- [ ] Admin can access `/admin`.
- [ ] Customer can book shipment.
- [ ] Price updates when weight/service/COD changes.
- [ ] Tracking ID is unique.
- [ ] Customer sees only their own shipments.
- [ ] Customer can filter shipments.
- [ ] Customer can cancel only Pending shipments.
- [ ] Public tracking shows required status timeline.
- [ ] Public tracking hides emails and full phone numbers.
- [ ] Admin sees required summary cards.
- [ ] Admin can view all shipments.
- [ ] Admin can update status with a note.
- [ ] Admin can delete after confirmation.
- [ ] 404 route works.
- [ ] Mobile layout works at 360px, 390px, 768px, and desktop widths.
- [ ] README includes vision, USP, persistence choice, setup, screenshots, and demo credentials.
- [ ] App is deployed on Vercel or Netlify.

### RAASTA differentiation acceptance checklist
- [ ] Recipient can submit a delivery preference/reschedule request (P1).
- [ ] Admin can review that request (P1).
- [ ] Failed attempt requires a reason (P1).
- [ ] Shipment history is append-only (P1).
- [ ] Customer can create a support ticket (P1).
- [ ] Admin can resolve a ticket (P1).
- [ ] COD ledger distinguishes expected, collected, and settled amounts (P1).
- [ ] Demo/simulated integrations are labelled honestly.

---

## 17. Development Plan — Build in This Order

Do not ask an AI coding tool to generate the entire app in one pass. Build, run, inspect, and test one phase at a time.

### Phase 1 — Project foundation
- Create Vite React JavaScript project.
- Install React Router and Tailwind using current official setup instructions.
- Set up global styles, fonts, icons, and responsive shell.
- Create folder structure.
- Build Navbar, Footer, Button, Input, Badge, Modal.

**Exit condition:** app runs and shared layout looks correct on mobile and desktop.

### Phase 2 — Supabase foundation, routing, and authentication
- Create the Supabase project and configure `.env` from `.env.example`.
- Install and configure `@supabase/supabase-js`.
- Add SQL migrations for profiles and core tables; enable and test RLS.
- Create AuthContext and reducer using Supabase Auth.
- Implement customer registration, login, logout, profile loading, and session restoration.
- Provision the demo admin account securely outside public registration.
- Implement PublicRoute and PrivateRoute with role checks.
- Test refresh persistence and unauthorized database requests.

**Exit condition:** every route follows the role/access matrix, and database policies prevent customer access to other users' records even if someone bypasses the UI.

### Phase 3 — Shipment domain and booking
- Define shipment data model and apply database migration.
- Create price calculator and tracking ID utility; validate authoritative values in database/server-side operations where needed.
- Create ShipmentContext and reducer backed by shipment service functions.
- Build booking form with validation and price breakdown.
- Insert shipment through Supabase and show confirmation.
- Verify customer ownership is derived from authenticated identity, not trusted from arbitrary form input.

**Exit condition:** a customer can create a shipment and see it after refresh, while another customer cannot read or modify it.

### Phase 4 — Customer dashboard and public tracking
- Build dashboard metrics.
- Build shipment list, search, and filters.
- Build shipment details.
- Build public tracking lookup and progress timeline.
- Implement privacy masking.

**Exit condition:** customer sees only their records; guest can track safely by ID.

### Phase 5 — Admin operations
- Build admin metrics.
- Build all-shipment table.
- Add status update modal with required note.
- Add delete confirmation.
- Add activity history and failed-attempt reason.

**Exit condition:** admin can manage records without breaking customer views.

### Phase 6 — Differentiation features
- Delivery preference/reschedule request.
- Support ticket workflow.
- COD ledger.
- In-app notifications.
- Multi-tracking lookup.

**Exit condition:** each added feature has a complete customer-to-admin workflow.

### Phase 7 — QA, README, and deployment
- Test all acceptance criteria.
- Fix responsive issues and console errors.
- Add screenshots.
- Write README.
- Deploy to Vercel/Netlify.
- Test the deployed app and demo credentials.

**Exit condition:** public live link works and README is complete.

---

## 18. README Content Required

The final README should include:
1. Project name and short description.
2. Product Vision.
3. Target users.
4. Product Vision & Unique Selling Point (USP).
5. Features (assignment-required vs additional).
6. Tech stack.
7. Supabase setup, database schema/migrations, RLS policies, environment variables, and limitations.
8. Folder structure.
9. Local setup instructions.
10. Demo admin/customer credentials.
11. Screenshots.
12. Live deployment URL.
13. Known limitations and future roadmap.

Suggested USP paragraph:

> RAASTA is a customer-control-focused logistics platform concept for individuals and growing online sellers in Pakistan. Beyond parcel booking and tracking, it brings transparent price breakdowns, recipient delivery preferences, recorded delivery attempts, COD visibility, returns awareness, and trackable support requests into one simple experience. Its goal is to make the delivery journey easier to understand and manage for both senders and recipients.

---

## 19. Research Notes and Product Assumptions

These notes inform product thinking; they are not assignment requirements.

- Leopards publicly describes e-commerce services including COD, tracking, pickup, and returns-related logistics. This is why RAASTA should not present those basic capabilities as unique by themselves.
- Daraz Express has expanded its logistics offering beyond the Daraz marketplace, so RAASTA should not assume marketplace-linked logistics is the only competitor model.
- Public reporting and an IBA research project point to operational trust, failed-delivery verification, returns communication, and refund coordination as useful areas to study.
- COD is important in Pakistan's e-commerce ecosystem; a seller-facing ledger is therefore a useful prototype feature.
- Competitor offerings, service areas, prices, and settlement terms change. Do not copy unverified prices or make unsupported competitor claims in the final presentation.

### Sources consulted
- Bano Qabil supplied assignment PDF (3 pages): React JS Development Assignment — Logistics Startup Web App.
- Leopards e-commerce services: https://ecom.leopardscourier.com/business/ecommerce-economy
- Daraz Express expansion coverage: https://propakistani.pk/2026/07/21/daraz-accelerates-dexs-expansion-across-pakistans-logistics-sector/
- IBA research project on Daraz returns: https://ir.iba.edu.pk/research-projects-mba/340/
- Business Recorder interview on Daraz logistics and fulfilment: https://www.brecorder.com/news/amp/40442253

---

## 20. Final Product Decision

**Build RAASTA as a logistics service platform with a customer-control and seller-operations focus.**

Do not attempt to build a Daraz-style shopping marketplace. Daraz is primarily an e-commerce marketplace, while the Bano Qabil assignment specifically asks for a logistics startup where customers book and track parcels and admins manage deliveries.

The strongest student-project strategy is:
1. Complete every P0 assignment requirement first.
2. Make the core experience polished and reliable.
3. Add two or three complete P1 differentiators rather than ten unfinished features.
4. Explain clearly in the README and presentation what is implemented, what is simulated, and what would require a real backend/operations network.

**Definition of done:** A customer can register, book and track a parcel; an admin can manage its delivery lifecycle; public tracking protects private data; and the product demonstrates a clear, defensible RAASTA value proposition.


## 21. Instructions for GitHub Copilot / AI Coding Agent

Treat this specification as the product and engineering source of truth. Before changing code, inspect the existing repository, package files, and current implementation. Do not replace working code or change the selected stack without a clear reason.

### Mandatory implementation decisions
1. Use React + Vite + JavaScript, React Router, Tailwind, Context API + `useReducer`, and **Supabase** for authentication and persistent database storage.
2. Do not silently fall back to localStorage as the primary database or authentication system. localStorage may be used only for harmless UI preferences or temporary drafts, never as a substitute for Supabase persistence/security.
3. Build the app in the phases in Section 17. Complete and test one phase before moving to the next.
4. Preserve every mandatory Bano Qabil route, reducer action, feature, and submission requirement.
5. Use the schema, relationships, and RLS rules in Section 9. Never weaken RLS just to make a screen work.
6. Never expose a Supabase service-role key, private key, password, or privileged secret in frontend source, Git history, screenshots, or `.env.example`.
7. Do not invent live courier integrations, GPS, SMS, WhatsApp, payment, or settlement behaviour. Label prototypes and simulated actions.
8. Keep components reusable and accessible; handle loading, empty, success, validation, and error states.
9. Do not fabricate demo credentials. Document credentials only after a real demo account has been configured.
10. After each phase, report files created/changed, commands run, tests performed, known issues, and the next phase.

### Required Copilot workflow
- First produce a concise repository audit and implementation plan; do not immediately generate the whole application.
- Ask for the Supabase project URL and anon/publishable key only when configuration is needed. Never ask the user to paste a service-role key into chat or frontend code.
- If credentials are not yet configured, create `.env.example`, setup documentation, client initialization, and safe placeholder handling; do not pretend the database connection works.
- Create SQL migration files and explain how to apply them. Include RLS policies and a test matrix for customer A, customer B, and admin.
- Implement service modules first, then connect contexts, then pages/components.
- Run the available lint/build/test commands after each phase and fix errors before continuing. If a command cannot be run, state that clearly.
- Keep the README synchronized with the actual implementation and clearly separate completed features from planned features.

### Definition of backend completion
Backend is not complete merely because a Supabase client is initialized. It is complete only when Auth works, required tables/migrations exist, RLS is enabled and tested, customer data isolation works, admin-only actions are protected, shipment CRUD/status history works, and setup instructions are reproducible.
