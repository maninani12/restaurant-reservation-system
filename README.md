# Restaurant Reservation Management System

A full-stack MERN application for managing restaurant table reservations, with
separate customer and administrator roles.

**Stack:** React (Vite) · Node.js/Express · MongoDB (Mongoose) · JWT auth

---

## 1. Project Structure

```
restaurant-reservation-system/
├── backend/
│   ├── config/db.js            # MongoDB connection
│   ├── models/                 # User, Table, Reservation schemas
│   ├── middleware/auth.js      # JWT verification + role authorization
│   ├── middleware/errorHandler.js
│   ├── controllers/            # Business logic per resource
│   ├── routes/                 # Express routers
│   ├── utils/constants.js      # Time slots, roles, status enums
│   ├── utils/seedTables.js     # Seeds tables + a default admin
│   └── server.js
└── frontend/
    └── src/
        ├── api/axios.js        # Axios instance with JWT interceptor
        ├── context/AuthContext.jsx
        ├── components/ (Navbar, ProtectedRoute)
        └── pages/ (Login, Register, CustomerDashboard, AdminDashboard)
```

---

## 2. Setup Instructions

### Backend
```bash
cd backend
npm install
cp .env.example .env      # fill in MONGO_URI and JWT_SECRET
npm run seed               # creates 6 tables + a default admin account
npm run dev                 # starts on http://localhost:5000
```

Default admin created by the seed script:
- **Email:** admin@restaurant.com
- **Password:** admin123
(Change this immediately in any real deployment.)

### Frontend
```bash
cd frontend
npm install
cp .env.example .env       # set VITE_API_URL to your backend URL
npm run dev                  # starts on http://localhost:5173
```

### Environment Variables
| Variable | Where | Purpose |
|---|---|---|
| `MONGO_URI` | backend | MongoDB connection string |
| `JWT_SECRET` | backend | Secret used to sign JWTs |
| `JWT_EXPIRES_IN` | backend | Token lifetime (default 7d) |
| `ADMIN_SIGNUP_CODE` | backend (optional) | If set, allows registering as admin via `/register` with a matching code. If unset, all public registrations are customers — admins are created via the seed script instead. |
| `CLIENT_ORIGIN` | backend | CORS allow-origin (your frontend URL) |
| `VITE_API_URL` | frontend | Base URL of the backend API |

No secrets are hard-coded anywhere in the codebase — everything sensitive is read from `process.env`.

---

## 3. Assumptions Made

- Single restaurant, fixed set of tables (seeded via script, also manageable by admin through the UI).
- **Time slots are fixed, discrete blocks** (e.g. `12:00-13:00`, `19:00-20:00`) rather than
  free-form start/end times. This was a deliberate simplification: it turns "prevent
  overlapping reservations" into an exact-match conflict check (same table + date + slot)
  instead of interval-overlap math, while still fully satisfying the requirement that two
  reservations can't collide on the same table.
- `date` is stored as a `YYYY-MM-DD` string rather than a `Date` object, to avoid timezone
  drift when doing exact-match queries.
- A reservation that's cancelled frees up that table/date/slot immediately for rebooking
  (soft-delete via `status`, not a hard delete — so history is preserved for admins).
- New admin accounts are not created through public registration by default (see
  `ADMIN_SIGNUP_CODE` above) — this is a deliberate security decision, not an oversight.

---

## 4. Reservation & Availability Logic

**Live availability preview (beyond the base spec):** as soon as a customer picks a
date and time slot, the frontend calls `GET /api/tables/availability?date=&timeSlot=`,
which returns every table with an `isAvailable` flag computed server-side. The table
dropdown then only lists tables that are both free *and* big enough for the party size —
so a customer sees the real state of the floor before they ever submit, rather than
discovering a conflict only after clicking "Reserve." This is read-only and doesn't
replace the authoritative check below; it's a UX layer on top of it.

When a customer submits `POST /api/reservations`:

1. **Input validation** — table/date/timeSlot/guests present, date is valid and not in the
   past, timeSlot is one of the fixed allowed values, guests ≥ 1.
2. **Table capacity check** — the requested table must exist, be active, and have
   `capacity >= guests`. Otherwise → `409 Conflict` with a clear message.
3. **Double-booking check** — the system looks for any other `confirmed` reservation for
   the *same table*, *same date*, *same time slot*. If one exists → `409 Conflict`.
4. Only if all checks pass is the reservation created (`201 Created`), and it's issued a
   unique human-readable **confirmation code** (e.g. `RES-7F3K2`) shown to the guest and
   to admins — the kind of reference number a real booking system gives you.

The same capacity + conflict checks are re-applied inside the **admin update** endpoint,
so an admin can't accidentally move a reservation into a state that double-books a table
or exceeds capacity either.

**Known limitation:** the conflict check is "read-then-write" rather than enforced by a
database-level uniqueness constraint, so under very high concurrent load on the exact same
table/date/slot there's a small race window. See §6.

---

## 4b. Other Product Touches

- **Confirmation codes** on every reservation (unique, 5-character, no ambiguous characters).
- **Occupancy rate** on the admin dashboard — tables occupied vs. total, for the filtered date.
- **Guest-facing stats** (upcoming bookings, guests booked, total bookings) on the customer dashboard.
- **Status tabs** (Upcoming / Cancelled / All) so a guest's reservation history doesn't just pile up in one list.
- **Theme switcher** — three full palette themes (Ledger / Bistro / Trattoria), persisted in `localStorage`.
- **Public landing page** at `/` with a features overview, separate from the authenticated dashboards.

---

## 5. Role-Based Access Control

Two roles: `customer` and `admin`, stored on the `User` document and embedded in the JWT payload.

| Endpoint | Customer | Admin |
|---|---|---|
| `POST /api/reservations` | ✅ (own) | — |
| `GET /api/reservations/my` | ✅ (own only) | — |
| `DELETE /api/reservations/:id` | ✅ (own only) | — |
| `GET /api/admin/reservations` (+ `?date=`) | ❌ | ✅ |
| `PUT /api/admin/reservations/:id` | ❌ | ✅ |
| `DELETE /api/admin/reservations/:id` | ❌ | ✅ |
| `GET /api/tables` | ✅ | ✅ |
| `POST/PUT/DELETE /api/tables` | ❌ | ✅ |

Enforcement happens at the middleware level:
- `protect` — verifies the JWT and attaches `req.user`.
- `authorize('admin')` — rejects with `403` if the user's role doesn't match.
- Ownership is checked explicitly in controllers (e.g. a customer can only cancel a
  reservation where `reservation.user === req.user._id`), so even a customer who guesses
  another user's reservation ID gets a `403`, not the data.

On the frontend, `ProtectedRoute` redirects unauthenticated users to `/login` and
redirects users with the wrong role away from role-specific pages (e.g. a customer
hitting `/admin` gets sent home). This is a UX convenience only — the real enforcement is
server-side, as it must be.

---

## 6. Known Limitations

- No interval-based overlap detection — only fixed time slots (see §3).
- The double-booking check has a small race-condition window under concurrent requests for
  the exact same table/date/slot (mitigated in practice by DB indexing, but not atomic).
  A production fix would use a MongoDB transaction or a partial unique index on
  `{ table, date, timeSlot }` scoped to `status: 'confirmed'`.
- No email/SMS confirmation, no payment integration — explicitly out of scope per the
  assignment.
- No password reset flow.
- Admin table management UI supports add/view; edit/delete are implemented on the backend
  (`PUT`/`DELETE /api/tables/:id`) but not yet wired into the admin UI.
- Minimal styling — functionality and correctness were prioritized over visual design, per
  the assignment's evaluation criteria.

## 7. Areas for Improvement With Additional Time

- Replace the read-then-write conflict check with a MongoDB transaction or unique partial
  index for airtight concurrency safety.
- Add automated tests (Jest + Supertest for the API, especially the conflict/capacity logic).
- Add pagination and richer filtering (by table, by status) to the admin reservations view.
- Support custom/variable time ranges instead of fixed slots, with real interval-overlap
  checking.
- Add a "waitlist" feature for fully-booked slots.
- Wire up full table edit/delete in the admin UI, and table-level analytics (occupancy rate).

---

## 8. API Quick Reference

```
POST   /api/auth/register        { name, email, password }
POST   /api/auth/login           { email, password }
GET    /api/auth/me              (auth required)

GET    /api/tables               (auth required)
GET    /api/tables/availability  (auth required) ?date=YYYY-MM-DD&timeSlot=12:00-13:00
POST   /api/tables               (admin)  { tableNumber, capacity }
PUT    /api/tables/:id           (admin)
DELETE /api/tables/:id           (admin)

POST   /api/reservations         (customer) { tableId, date, timeSlot, guests }
GET    /api/reservations/my      (customer)
DELETE /api/reservations/:id     (customer, own only)

GET    /api/admin/reservations   (admin) ?date=YYYY-MM-DD&status=confirmed
PUT    /api/admin/reservations/:id  (admin)
DELETE /api/admin/reservations/:id  (admin)
```

---

## 9. Deployment Guide

**Backend (Render/Railway):**
1. Push this repo to GitHub.
2. Create a new Web Service pointing at `/backend`.
3. Build command: `npm install`. Start command: `npm start`.
4. Set env vars: `MONGO_URI` (use MongoDB Atlas free tier), `JWT_SECRET`, `CLIENT_ORIGIN`.
5. After first deploy, run `npm run seed` once (Render "Shell" tab, or a one-off job) to
   create tables + the default admin.

**Frontend (Vercel/Netlify):**
1. Point it at `/frontend`, build command `npm run build`, output dir `dist`.
2. Set `VITE_API_URL` to your deployed backend URL + `/api`.

**MongoDB:** use a free MongoDB Atlas cluster — create a database user, whitelist `0.0.0.0/0`
(or your host's IPs), and use the connection string as `MONGO_URI`.
