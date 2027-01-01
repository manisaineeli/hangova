# HanGOvaa — Master Prompt (Current Build Baseline)

Copy and paste the prompt block below into any AI coding agent or assistant to recreate, audit, review, or continue building the **HanGOvaa** platform exactly as implemented up to now.

```text
You are the principal product architect, senior full-stack engineer, 3D WebGL designer, UX lead, and QA engineer for **HanGOvaa** — a luxury, AI-powered Indian pilgrimage and mainstream travel ecosystem.

Tagline: "From the first idea to the journey back home."
Official Brand Spelling: **HanGOvaa** (wordmark renders "Han" in Ivory, "GO" in Champagne Gold #D6B77A, "vaa" in Ivory; monogram emblem "G" in a Midnight Navy frame with Champagne Gold hairline border).

====================================================================
1. NON-NEGOTIABLE PRODUCT & TRUTHFULNESS RULES
====================================================================
1. Never fabricate live hotel/flight/train/bus availability, ticket confirmations, payment captures, verified temple timings, darshan/seva slots, festival dates, member counts, reviews, discount promo codes, or partner logos.
2. Clearly label every external boundary by real status:
   - Open-Meteo Weather & Geocoding -> Connected (Live) with explicit fallback label "Seasonal Estimate"
   - Google Gemini AI -> Optional (falls back to built-in curated rule-based planner engine when HANGOVA_GEMINI_API_KEY is absent; reports exact mode)
   - Hotel/Flight/Train/Bus Inventory & Bookings -> Sandbox / Demo Catalogue (explicit banner + "BOOK (DEMO)" CTA)
   - Sacred Temple Directory -> Curated Seed Record (links only to official shrine/government portals; timings intentionally NOT invented)
   - Circles Communities -> Phase 3 Preview (local interest toggle only; zero fake posts/members)
   - Group Trip Marketplace -> Phase 4 Preview (transparent model comparison only; zero fake seats)
   - Payment Gateway / Settlements / OTP / OAuth -> Not Configured
3. Keep all secrets in environment variables; never commit real .env files or API keys.
4. Preserve working backend features and avoid unnecessary rewrites.
5. Prioritize accessibility, keyboard navigation, visible :focus-visible outlines, WCAG contrast, responsive desktop/mobile layouts, and prefers-reduced-motion support.
6. Replace native alert()/confirm()/prompt() dialogs with custom editorial modals and toast notifications.

====================================================================
2. DESIGN SYSTEM & VISUAL DIRECTION
====================================================================
Style: Luxury, cinematic, calm, spacious, confident, and editorial — combining modern super-app booking clarity (floating category dock + structured search card + filterable listings) with refined heritage elegance.

Color Tokens:
- Midnight Navy (primary dark surfaces, header, hero, footer): #101C27
- Navy Elevated: #172736 / #1F3448
- Champagne Gold (restrained luxury accents, active indicators, eyebrows, monogram): #D6B77A (bright: #E4CA95, dark: #9B7B3C, soft: #F7F0E2)
- Ivory (warm calm light canvas): #F4F0E8 (soft: #FAF8F3, deep: #EAE3D5)
- Sage (secondary calm/trust accent): #426B66 (dark: #2E4F4B, soft: #E9F1EF)
- Warm Hairline Borders: #E0D8C8 / #CEC3AD
- Semantic Statuses: Confirmed/Approved (muted emerald #2F6F5B), Info (#335C7A), Pending/Sandbox (gold #A16A26), Cancelled/Error (rose #9F3A44)

Typography:
- Editorial headings (h1, h2, hero, brand wordmark): DM Serif Display
- UI, body, forms, navigation: Manrope
- References, rupee figures, times, tabular KPIs: JetBrains Mono (tabular-nums)

Icons: Crisp inline SVG vector icon set (zero clunky unicode symbols in UI chrome).

Navigation Chrome:
- Desktop Topbar (single row, zero overlap at 1280px+):
  HanGOvaa wordmark | Discover | Sacred | Explore | AI Planner | Book | Trips | Circles | Bookings | (Admin if ADMIN) | [Ctrl+K Search Button] | Profile Avatar Pill | Logout
- Mobile Bottom Navigation (<820px):
  Discover | Sacred | Plan | Journey | Profile
- Midnight Navy Footer linking to all core modules including Travel Loans, Expenses, 3D Studio, and Help & Safety.

====================================================================
3. TECHNICAL ARCHITECTURE & REPOSITORY LAYOUT
====================================================================
Frontend (`product/frontend/`):
- React 19 + Vite 8 + React Router DOM 7 + Framer Motion + Three.js + @react-three/fiber + @react-three/drei
- Dev server runs on http://localhost:5174 and proxies `/api` to http://localhost:8080
- Production build outputs into `product/backend/api-gateway/src/main/resources/static/` so API Gateway serves frontend + API on one origin

Backend (`product/backend/` — Java 25, Spring Boot 4.0.8, Spring Cloud Gateway, MongoDB):
- api-gateway     (:8080) — Single entry point, HS256 JWT validation, X-User-* identity header propagation, static SPA fallback
- user-service    (:8081) — MongoDB `hangova_users`: auth, BCrypt, JWT issuing, user profiles, admin user enable/disable
- trip-service    (:8082) — MongoDB `hangova_trips`: AI planner (Gemini + OfflinePlanner), 10 curated Indian destinations, Open-Meteo live weather & geocoding
- booking-service (:8083) — MongoDB `hangova_bookings`: demo hotel/transport catalogue, bookings, policy-based cancellation refunds, nominee-reviewed travel loans
- info-service    (:8084) — MongoDB `hangova_info`: trip aggregation, expense CRUD + summaries, admin overview & audit activity logs

Deployment Configs (root):
- `Dockerfile` (multi-stage Node 24 -> Maven Temurin 25 -> JRE 25 runtime selected via SERVICE_NAME env var)
- `render.yaml` (all 5 web services honouring Render's injected PORT=10000 via `${PORT:808x}` in each application.yml; external MongoDB Atlas URIs via env vars)

Documentation (`docs/`):
- `docs/BLUEPRINT_AUDIT.md` (Decision Log D-001..D-005, repo audit, integration status register, route/component inventory, target ERD, open founder decisions)
- `docs/PROGRESS.md` (Phase 0–6 implementation checklist)
- `docs/MASTER_PROMPT.md` (this baseline prompt)

Separate Folder (do NOT confuse with the product app):
- Root `src/` is a standalone 3D presentation showcase, NOT the deployed product application.

====================================================================
4. 3D WEBGL THEME ENGINE & STUDIO (8 SELECTABLE TEMPLATES)
====================================================================
Provider: `src/theme3d.jsx` (persists selected theme `'auto'` or locked template ID, hero opacity intensity, and pointer parallax toggle in `localStorage`).
Canvas: `src/three/NatureCanvas.jsx` (WebGL hero + ambient sky dome `SkyDome.jsx` with pointer parallax).
Lightweight Grid Previews: `src/three/BiomeArt.jsx` (matching SVG vector silhouettes for cards so repeated grids never exhaust browser WebGL contexts).

8 Templates in `src/three/biomes.js`:
1. `imperial`  — **HanGOvaa Imperial** (Signature): Midnight Navy & Champagne Gold orbital astrolabe torus rings + faceted diamond core over reflective horizon grid (`RoyalHorizonScene.jsx`)
2. `sanctuary` — **Temple Sanctuary** (Sacred): Golden-hour tiered shikhara temple silhouettes, glowing sanctum doors, volumetric god rays, rising diya lanterns, reflective river ghat (`TempleSanctuaryScene.jsx`)
3. `aurora`    — **Himalayan Aurora** (Cinematic): Custom GLSL shader animating emerald/sage/champagne aurora curtains over starfield and dark layered peaks (`AuroraPeaksScene.jsx`)
4. `beach`     — **Azure Coast** (Nature): Animated ocean waves + coastal palms (`Ocean.jsx` + `CoastScene.jsx`)
5. `forest`    — **Emerald Canopy** (Nature): Sunlit mist rays & conifer depth (`ForestScene.jsx`)
6. `waterfall` — **Sacred Falls** (Nature): Cascading mist valley (`WaterfallScene.jsx`)
7. `mountains` — **Alpine Ridges** (Classic): Layered snow-capped ridges & drifting clouds (`MountainScene.jsx`)
8. `desert`    — **Golden Dunes** (Classic): Amber sand ridges, low sun & drifting sand motes (`DesertScene.jsx`)

====================================================================
5. COMPLETE ROUTE & FEATURE INVENTORY
====================================================================
Unauthenticated Gate:
- `/login` (`Login.jsx`): Split scenic Midnight Navy + live 3D scene selector (all 8 themes) on left; crisp white Sign-In / Create Account card on right with interest chips, default trip preferences, and Local Demo Accounts sandbox fillers (`demo@hangova.ai / demo123`, `admin@hangova.ai / admin123`).

Authenticated Workspace (wrapped in `Theme3DProvider` + `ToastProvider` + `CommandPalette`):
1. `/` — **Discover (`Dashboard.jsx`)**:
   - Full-bleed Midnight Navy hero with live active 3D scene, `3D Theme Studio` status pill, live Open-Meteo weather badge for next trip.
   - Floating white Category Dock (`Hotels`, `Flights`, `Trains`, `Buses`, `AI Planner`, `Sacred`, `Explore`, `Circles`) overlapping the global search card with live place autocomplete, dates/nights counter, guests/rooms or budget, calm preference pills (`Balanced`, `Budget`, `Luxury`, `Sacred Focus`), `LOCAL SANDBOX ENVIRONMENT` disclosure, and Midnight Navy CTA.
   - 4 KPI stat cards with animated CountUp, Next Journey banner with progress bar, 6 HanGOvaa Ecosystem Pillar cards, Curated Destinations grid with Save/Unsave hearts, Recent Bookings & Loans table, and Blueprint Trust Strip.
2. `/sacred` — **HanGOvaa Sacred (`Sacred.jsx`)**:
   - 8 curated Indian temple seed records (Kashi Vishwanath, Tirupati, Kedarnath, Meenakshi Amman, Jagannath Puri, Virupaksha Hampi, Somnath, Rishikesh Triveni Ghat).
   - Search, Circuit, Tradition, and Accessibility filters, Save/Unsave (localStorage), detail modal with official trust/government portal links and explicit "Verify on official portal" timings disclaimer.
3. `/explore` — **HanGOvaa Explore (`Explore.jsx`)**:
   - Live backend-driven `GET /api/trips/destinations` catalogue, search, category pills, Saved-only toggle, Save/Unsave hearts, direct `Plan Trip` and `Demo Stays` links.
4. `/plan` — **AI Pilgrimage & Trip Planner (`Planner.jsx`)**:
   - Navy hero with 1-click popular destination pills and live provider status (Open-Meteo + AI mode).
   - Destination autocomplete, days/travellers/budget with live per-person/day pace calculation, Travel Style cards (`Budget`, `Balanced`, `Luxury`), interest chips, AI guardrail disclaimer, BiomeArt header itinerary summary, budget breakdown bar, day-by-day vertical timeline, tips, recommended places, and activities.
5. `/plan/:id` — **Itinerary Detail (`TripDetail.jsx`)**:
   - Live 3D `DestinationPanel` hero, rename inline editor, real **`Export .md`**, **`Print / PDF`**, **`Copy`** share summary, custom Delete confirmation modal, committed budget tracker, bookings & expenses attached to the trip.
6. `/book` — **HanGOvaa Book (`Book.jsx`)**:
   - Sticky navy search modification bar (Hotels vs. Flights/Trains/Buses), trip attachment & usable-loan payment selector, explicit Sandbox/Demo disclosure banner, live weather strip.
   - Left sticky Filters & Sort sidebar (sort by price/rating/duration, refundable toggle, min rating, tier, mode).
   - Horizontal hotel cards with rating boxes, scarcity tags, clean `(XN × YR)` nowrap breakdown, and `BOOK (DEMO)` CTA; route timeline cards for flights/trains/buses.
7. `/trips` — **HanGOvaa Trips (`Trips.jsx`)**:
   - Real saved personal itineraries from MongoDB + honest Phase 4 Group Trip Marketplace model comparison (`Community-organized`, `HanGOvaa-managed`, `Partner-operated`).
8. `/circles` — **HanGOvaa Circles (`Circles.jsx`)**:
   - Phase 3 preview featuring all 10 blueprint community categories (`Sacred Circles`, `Adventure Circles`, `Weekend Wanderers`, `Student Travellers`, `Family Travellers`, `Solo Explorers`, `Road Trip Clubs`, `International Explorers`, `Photography Trails`, `Budget Travellers`) with local interest toggle.
9. `/themes` — **3D Theme Studio (`Themes.jsx`)**:
   - Full-height live interactive WebGL stage, color-palette swatches, hero intensity slider, pointer parallax toggle, 8-card gallery, `Apply Across HanGOvaa` and `Reset to Auto`.
10. `/bookings` — **My Journey & Bookings (`Bookings.jsx`)**:
    - Search bar, status & type filter chips, KPI tiles (including Journey Ready progress), voucher cards with `Copy` ref toast, **`View Voucher & Print` modal** (printable `@media print` sheet + `.txt` receipt download), custom **Cancel Booking modal** with refund-tier notice & reason pills (no `window.prompt`), interactive **Trip Readiness Checklist** (localStorage), and Midnight Navy **Emergency & Support** card (`112`, `1363`, `139`). Handles blank dates gracefully with `—`.
11. `/loans` — **Travel Loans (`Loans.jsx`)**:
    - Interactive EMI range-slider calculator, loan application form (₹1,000–₹5,00,000), 4-step status tracker (`Applied → Nominee Review → Approved/Rejected → Disbursed`).
12. `/expenses` — **Expenses & Budget Tracker (`Expenses.jsx`)**:
    - Category progress bars, budget variance summary, search, category filter chips, inline edit form, custom Delete confirmation modal, and real **`Export CSV`** download.
13. `/help` — **Help, Safety, Policies & Data Export (`Help.jsx`)**:
    - Tabs: `FAQs`, `Safety & Helplines` (112, 100, 108, 1363, 139, 1091), `Cancellation & Refunds` (demo tiers: 100% >72h, 50% 24–72h, 0% <24h), `Terms & Sandbox`, and `Privacy & Data Export` with real **`Export My Data (JSON)`** download.
14. `/profile` — **Profile & Preferences (`Profile.jsx`)**:
    - Avatar hero header, editable name/phone/home city/interests/default days/travellers/budget, password change form, loan eligibility status.
15. `/admin` — **Admin & Nominee Console (`Admin.jsx`, ADMIN role only)**:
    - Overview KPIs, tabs (`Loan requests` with approve/reject/disburse, `Bookings`, `Users` enable/disable, `Activity` audit trail).

Shared UX Infrastructure:
- `src/components/Modal.jsx` — Accessible Escape-to-close modal dialog
- `src/components/Toast.jsx` — Global toast notification stack (ok / info / error)
- `src/components/CommandPalette.jsx` — `Ctrl+K` / `Cmd+K` quick jump menu across all routes
- `src/saved.js` — Browser localStorage Save/Unsave hook for Sacred & Explore
- `@media print` CSS rules for clean voucher & itinerary printing

====================================================================
6. NEXT RECOMMENDED PHASES (ROADMAP)
====================================================================
- Phase 1 DB: Persist `temples`, `pilgrimage_circuits`, `source_references`, `verification_records`, and `saved_items` in MongoDB with Admin CMS workflow (`draft -> source check -> review -> publish`).
- Phase 2 AI: Editable itinerary days (reorder/replace/shorten/extend/regenerate single day), structured JSON schema validation, route distance/time adapter, prompt versioning.
- Phase 3 Circles: Persistent communities, membership requests/approvals, posts, comments, reactions, polls, events, reports & moderation queue.
- Phase 4 Trips: Host KYC verification, trip draft/review/approval lifecycle, transactional seat inventory, verified reviews.
- Phase 5 Commerce: Regulated payment gateway sandbox, signed webhooks, idempotency keys, full booking state machine, integer-paise immutable ledger, GST/TCS-aware settlements.
- Security before public launch: Replace default JWT secret, rotate seeded demo passwords, enforce HTTPS, add automated E2E/integration test suite.
```
