# HanGOvaa — Master Blueprint Audit & Phase 0 Foundation

> Authoritative baseline audit against **Master Product, Business & Technical Blueprint v1.0 (26 December 2026)**.

## 1. Product Decision Log

| ID | Date | Decision | Rationale / Source |
|---|---|---|---|
| `D-001` | 2026-12-26 | **Official brand name is `HanGOvaa`** (styled `HanGOvaa`, highlighting `GO` in Champagne Gold `#D6B77A`). | Explicit founder instruction superseding PDF spelling `"Hangova"` (recorded per Appendix C). |
| `D-002` | 2026-12-26 | **Preserve the existing working stack** (React 19 + Vite, Spring Cloud Gateway, 4 Spring Boot microservices, MongoDB) instead of rewriting to Next.js/NestJS/PostgreSQL. | Per Section 0: *"Use the stack already present if it is sound. Preserve working features and avoid unnecessary rewrites."* Target modular-monolith/Postgres migration path remains documented for Phase 5/6 evaluation. |
| `D-003` | 2026-12-26 | **Adopt the Blueprint Design System immediately:** Midnight Navy `#101C27`, Champagne Gold `#D6B77A`, Ivory `#F4F0E8`, Sage `#426B66`, `DM Serif Display` headings + `Manrope` UI/body. | Per Section 9.1 & Appendix A #10: luxury, cinematic, calm, spacious, accessible. |
| `D-004` | 2026-12-26 | **Strict truthfulness / sandbox labelling.** Remove fabricated promo codes (`HANGOVASTAY`, `ZEROFEE`, `35% OFF`). Label hotel/transport inventory as **Demo / Sandbox Catalogue**, temple entries as **Curated Seed — Verify Official Timings**, and Circles/Community Trips as **Phase 3 Preview**. | Per Section 0, 5.5, 8.3 & 12.3. |
| `D-005` | 2026-12-26 | **Local-first running mode:** Existing backend JARs + Vite dev server run locally on `:5174` / `:8080–8084` with MongoDB on `:27017`. | Ready for Phase 1 review before Render redeployment. |
| `D-006` | 2026-12-27 | **Community-first ecosystem evolution (`HANGOVA`):** Brand tagline updated to *"Don't just travel. Belong somewhere."*; palette refined to Midnight Navy `#0B1220`, Warm White `#F6F7F5`, Electric Teal `#14B8A6` & Lime `#84CC16`; Travel Finance repositioned strictly as **non-lender** (partner links pending onboarding, savings-first planner, legacy loan API tucked into explicit Sandbox drawer); added Group Expense Splitter, Smart Packing Assistant, Journey Journal (`/journal`), Optional Quests (`/quests`), and English/Telugu/Hindi switcher. | Explicit founder brief superseding `D-001` / `D-003` styling while preserving all truthfulness & working backend rules. |

---

## 2. Repository Audit

### What Already Exists & Is Reused
- **Edge & Microservices (`product/backend/`):**
  - `api-gateway` (`:8080`): Spring Cloud Gateway, WebFlux JWT validation, identity-header propagation, static SPA hosting.
  - `user-service` (`:8081`): Auth (`/api/auth/*`), profiles (`/api/users/me`), BCrypt hashing, HS256 JWT issuing, admin user enable/disable (`hangova_users`).
  - `trip-service` (`:8082`): AI trip planner (Gemini adapter with `OfflinePlanner` fallback), curated destinations catalogue (10 Indian destinations), Open-Meteo live weather & geocoding (`hangova_trips`).
  - `booking-service` (`:8083`): Demo hotel & transport search catalogue, booking creation/cancellation with refund tiers, travel loan workflow (`apply → approve → disburse`) (`hangova_bookings`).
  - `info-service` (`:8084`): Trip aggregation, expense tracking & category summaries, admin overview & audit activity log (`hangova_info`).
- **Frontend (`product/frontend/`):**
  - React 19 + Vite + React Router 7 + Framer Motion + Three.js (`NatureCanvas`, `BiomeArt`, 5 nature biomes).
  - Working pages: Login, Dashboard, Planner, TripDetail, Book, Bookings, Loans, Expenses, Profile, Admin.
- **Deployment configs (root):**
  - `Dockerfile`, `render.yaml` (updated to honour Render's `PORT=10000` via `${PORT:808x}`).
- **Separate showcase site (root `src/`):**
  - Standalone 3D presentation (explicitly **not** the deployed product app).

### What Is Missing vs. Blueprint v1.0
- **Phase 1 (Sacred & Explore CMS):** Persistent `temples`, `pilgrimage_circuits`, `source_references`, `verification_records`, `saved_items` collections & admin draft→review→publish workflow. (Currently `/sacred` ships with clearly labelled curated seed data and localStorage saved state; `/explore` reads live backend `/api/trips/destinations`.)
- **Phase 2 (AI Intelligence):** Structured JSON schema validation, editable itinerary days (reorder/replace/regenerate/shorten/extend), route-provider distance/time adapter, prompt registry, cost tracking.
- **Phase 3 (HanGOvaa Circles):** Persistent `communities`, `community_members`, `posts`, `comments`, `reactions`, `polls`, `events`, `reports`, `moderation_actions`.
- **Phase 4 (HanGOvaa Trips):** Host onboarding/KYC verification, trip creation/approval workflow, transactional seat inventory, participant updates, verified-booking reviews.
- **Phase 5 (Commerce & Settlement):** Real payment gateway sandbox with signed webhooks, idempotency keys, full booking state machine (`DRAFT → PENDING_PAYMENT → PAYMENT_PROCESSING → PAID_PENDING_CONFIRMATION → CONFIRMED → ...`), integer-paise immutable ledger, GST/TCS-aware host settlement engine.
- **Phase 6 (Mobile & Scale):** React Native + Expo apps, offline itinerary storage, real supplier APIs, subscriptions (`Plus`, `Family`, `Host Pro`), analytics taxonomy.

---

## 3. Architecture & Integration Status Register

```text
React 19 Web App (HanGOvaa · :5174 dev / bundled into :8080)
        │
        ▼
Spring Cloud API Gateway (:8080)  ── JWT Auth (HS256) + X-User-* Identity Headers
        ├──▶ user-service    (:8081) ── MongoDB hangova_users
        ├──▶ trip-service    (:8082) ── MongoDB hangova_trips    ──▶ Open-Meteo (Live) / Gemini (Optional)
        ├──▶ booking-service (:8083) ── MongoDB hangova_bookings ──▶ Curated Demo Catalogue (Sandbox)
        └──▶ info-service    (:8084) ── MongoDB hangova_info
```

| Integration | Status Label | Notes |
|---|---|---|
| Open-Meteo Weather & Geocoding | **Connected (Live)** | No API key needed; falls back to seasonal estimate when unreachable. |
| Google Gemini AI | **Not configured** | Uses built-in curated planner engine until `HANGOVA_GEMINI_API_KEY` is set. |
| Hotel / Flight / Train / Bus Inventory | **Sandbox / Demo** | Local curated catalogue in `booking-service`; **not** live supplier ticketing. |
| Temple Schedules & Darshan Slots | **Curated Seed (Phase 1)** | Static seed directory; timings intentionally NOT fabricated. |
| Payment Gateway & Split Settlements | **Not configured** | Demo booking confirmation + internal loan approval workflow only. |
| OTP / Google / Apple Sign-In | **Not configured** | Email + password with BCrypt + JWT active. |
| Email / SMS / Push Notifications | **Not configured** | Planned for Phase 4/5. |

---

## 4. Route & Component Inventory

### Frontend Routes (`product/frontend/src/App.jsx`)
| Route | Status | Pillar | Backing Data |
|---|---|---|---|
| `/` | Working | Discover (Homepage) | Live backend APIs (trips, bookings, loans, expenses, recommendations, weather) |
| `/sacred` | Working (Seed) | HanGOvaa Sacred | Curated seed temples + localStorage saved state |
| `/explore` | Working | HanGOvaa Explore | Live backend `GET /api/trips/destinations` + localStorage saved state |
| `/plan` | Working | HanGOvaa AI | Live backend `POST /api/trips/plan`, `GET /api/places/search`, `GET /api/weather/status` |
| `/plan/:id` | Working | HanGOvaa Journey | Live backend `GET /api/trips/:id`, bookings & expenses |
| `/book` | Working (Sandbox) | HanGOvaa Book | Backend demo catalogue `GET /api/hotels`, `GET /api/transport`, `POST /api/bookings` |
| `/trips` | Working (Hybrid) | HanGOvaa Trips | Saved itineraries from `GET /api/trips` + transparent Phase 3/4 group-trip model preview |
| `/circles` | Preview (Phase 3) | HanGOvaa Circles | 10 blueprint categories with local interest waitlist toggle |
| `/bookings` | Working (Sandbox) | HanGOvaa Journey | Live backend `GET /api/bookings`, `POST /api/bookings/:id/cancel` |
| `/loans` | Working (Sandbox) | Financing | Live backend `GET /api/borrow/mine`, `POST /api/borrow/apply` |
| `/expenses` | Working | HanGOvaa Journey | Live backend `/api/info/expenses*` |
| `/profile` | Working | Account | Live backend `/api/users/me` |
| `/admin` | Working (Admin only) | Business / Admin | Live backend `/api/admin/*`, `/api/users/admin`, `/api/borrow/all` |

---

## 5. Data Model & Target Blueprint Entities

**Currently persisted (MongoDB):**
- `hangova_users`: `users`
- `hangova_trips`: `trips`, `destinations`
- `hangova_bookings`: `bookings`, `borrow_requests`
- `hangova_info`: `expenses`, `activity_logs`

**Target blueprint additions (Phases 1–5):**
- **Sacred:** `temples`, `temple_aliases`, `temple_facilities`, `temple_schedules`, `festivals`, `pilgrimage_circuits`, `circuit_stops`, `source_references`, `verification_records`
- **Discovery:** `saved_items`, `editorial_collections`
- **Community:** `communities`, `community_members`, `posts`, `comments`, `reactions`, `polls`, `events`, `reports`, `moderation_actions`
- **Trips:** `group_trips`, `trip_hosts`, `trip_participants`, `trip_inventory`, `trip_updates`, `trip_reviews`
- **Payments/Ledger:** `payments`, `payment_attempts`, `refunds`, `ledger_entries` (integer paise!), `platform_fees`, `tax_lines`, `settlements`, `payouts`, `disputes`

---

## 6. Open Founder Decisions & Risks

Before moving to live commercial operations, founder/legal/CA review is still required for:
1. Final legal entity structure (e.g., Private Limited), incorporation & GST/TCS treatment.
2. Founder equity split, vesting, full-time commitment & reserved matters.
3. Initial pilot region, target temple circuits & commercial trip categories.
4. Payment gateway with marketplace/split-settlement onboarding.
5. Real travel inventory partners (hotels, flights, IRCTC-authorized trains, buses, cabs).
6. Final commission rates (pilot assumption: 10% community host, 8–12% verified operator, 15–25% managed gross margin) and cancellation policy versions.
7. **Security before public deploy:** Replace default JWT secret and rotate seeded demo passwords (`admin@hangova.ai`, `demo@hangova.ai`).
