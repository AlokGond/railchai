# RailChai

**Live:** [railchai.vercel.app](https://railchai.vercel.app) · **Source:** [github.com/AlokGond/railchai](https://github.com/AlokGond/railchai)

A fictional vintage railway pantry service, established 1952, built as a fully responsive React storefront. Passengers can browse the menu, build a chai tray, order against a PNR, and follow the cup from pantry car or platform stall to the berth. A three-role crew console handles the operations side.

The PNR desk uses **live Indian Railways PNR and train-schedule data** through ConfirmTkt's public web endpoints. Current tickets resolve to their real train, boarding/destination stations, seat (or waitlist status) and the major stops in between. Invalid, flushed or unavailable PNRs fall back to a fictional demo manifest so the flow never dead-ends.

## Stack

- React 19 + TypeScript
- Vite 8
- Supabase (Postgres, Realtime, RLS)
- Custom CSS (no UI framework)
- `lucide-react` icons
- Hand-drawn SVG illustrations

## Run locally

```bash
pnpm install
pnpm dev
```

Production build:

```bash
pnpm build
pnpm preview
```

To use the shared cloud order book, copy `.env.example` to `.env.local` and fill in the Supabase values:

```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Run `supabase/schema.sql` once in the Supabase SQL editor. Without these variables the app intentionally falls back to the localStorage demo.

## Features

- Filterable 12-item menu with spice levels and cart feedback
- Persistent cart (`localStorage`) with quantity controls and a slide-out tray
- Demo checkout with a printed-style order receipt and a 4-digit handover code
- PNR order desk: live 10-digit lookup, pantry-car aisle delivery, or platform-stall handover at the real route's major stops
- Loading, live, waitlist and demo-fallback states, with source attribution
- Live passenger tracker with order timeline, pantry slip, runner details, and OTP verification
- Three-role crew console: admin control room, vendor pantry/stall board, and delivery runner board
- Vendor flow: accept → start brewing → mark ready; runner flow: pick up → verify OTP → delivered
- Shared order book in Supabase Postgres, with realtime updates across devices and tabs
- Optimistic UI and a localStorage cache so the demo still works offline or before Supabase is configured
- Interactive route timeline with seven stations and a live-feeling departure board
- Story, postcards, testimonials, FAQ accordion, and newsletter mock
- Responsive layouts from 360px to wide desktop, including a mobile menu
- Reduced-motion support and keyboard-friendly dialog dismissal

## Live PNR lookup

The PNR desk calls two keyless ConfirmTkt web endpoints from the browser:

- `POST https://cttrainsapi.confirmtkt.com/api/v2/ctpro/mweb/{pnr}` for the ticket, train, boarding/destination and passenger status.
- `GET https://api.confirmtkt.com/api/trains/schedulewithintermediatestn?date=YYYY-MM-DD&trainNo={trainNo}` for the train's full schedule.

The PNR is mapped to the app's journey shape, and the schedule is filtered to the major stops between the boarding point and destination. Platform numbers and halt times come from the schedule. If the ticket is waitlisted or the chart is not prepared, the UI shows the live status (for example `GNWL 38`) instead of inventing a coach and berth.

These are undocumented public endpoints, not an official API. They can change or rate-limit without notice, so every live failure falls back to the fictional route below. Live lookups happen in the browser; the PNR is sent to ConfirmTkt, and RailChai has no server that stores it.

## Cloud sync

Orders live in the `public.orders` table defined in [`supabase/schema.sql`](supabase/schema.sql). Each row keeps the journey, line items and timeline as JSONB, with indexed `status`, `vendor_id` and `created_at` columns for the ops boards. Realtime broadcasts every insert and update, so a passenger on one phone, a vendor on a tablet and the admin console on a laptop see the same shift.

Writes are optimistic: the UI updates immediately, then queues an upsert per order ID so rapid vendor steps (`accept → brew → ready`) reach Postgres in order. A realtime subscription refetches the board, and a focus/online refresh reconciles anything missed while a tab was asleep. If Supabase is unreachable, the last cached order book stays visible and the crew console shows a **Sync retry** chip.

The RLS policies are permissive by design for this public demo. Add staff authentication and per-role policies before running a real paid service.

## Demo manifest

The four PNRs below are fictional and skip the live API. Any other 10-digit PNR first tries the live service; if it is invalid, flushed, or the service is down, the app uses the demo route instead.

| PNR | Passenger | Seat |
| --- | --- | --- |
| `4837261950` | Meera Kulkarni | B2 · 34 Lower |
| `7719024386` | Arjun Patel | C1 · 22 Upper |
| `2056139874` | Fatima Shaikh | D1 · 12 Side lower |
| `6604221873` | Rohan Deshmukh | B1 · 8 Lower |

Open **Crew console** from the PNR desk, footer, or mobile menu to switch between Admin, Vendor, and Delivery. A newly placed order appears under **New**; move it through the vendor board, then collect it from the delivery **Ready for pickup** queue. The demo handover code is shown on the runner card after pickup. **Reset demo data** in the admin console restores the seeded shift.

## Deploy

The app is a static Vite build deployed at [railchai.vercel.app](https://railchai.vercel.app). The Vercel project is connected to the GitHub repo, so pushes to `main` auto-deploy. The two `VITE_SUPABASE_*` variables are set for Production, Preview and Development. Build command: `pnpm build`; output directory: `dist`.

## Notes

RailChai's brand, passengers, menu and crew are fictional. Live PNR and schedule data is fetched from ConfirmTkt's public web endpoints and belongs to the respective railway data providers. RailChai is not affiliated with Indian Railways, IRCTC or ConfirmTkt. No payment is taken. Orders use a public demo Supabase table and the RLS policies are demo-grade, not production auth.
