# Vour

**In-person real estate, revolutionized.** Vour turns a home showing into a self-guided, card-by-card tour on the visitor's phone, styled like a "Wrapped" recap. The listing agent approves each visitor remotely, watches the tour live, and gets ratings and feedback at the end.

## What's in this first version

**Visitor (scans the QR sign at the door, no app to install)**
Welcome → name, email and mobile → texted 6-digit code → wait for the agent's approval → door code with a time window → room cards, "head upstairs" and "imagine living here" prompts, with one-tap reactions on each card (Love it / Not for me / Question) → home and tour ratings with an optional comment → realtor / follow-up questions → "Before you go" lock-up checklist (only if the tour has a door code) → check out → a "Your tour, wrapped" recap to share or save. A **Need help?** button is always on screen during the tour (asks the agent to get in touch, calls them, or dials 911).

**Agent dashboard (`/agent`)**
Approve or decline entry requests, see live tours step by step with **End tour**, read visit history and feedback, create tours, edit cards (point, title, fun fact, icon, colours), print the QR door sign, pause a tour, and toggle the safety rules.

**Not in this version:** Bluetooth direction finding, marketplace, white-labeling, billing, photo ID checks, smart-lock integration (the door code is the one the agent types in).

**Planned:** buyer accounts, so a buyer can look back at tours they have taken or that were shared with them.

## Try it on your computer

```bash
npm install
npm run dev
```

Open http://localhost:3000. With no accounts connected it runs in **demo mode**: sample data, text codes appear on screen instead of being texted, and the agent passcode is `vour-demo`. **Try the visitor tour** lists every tour you have built, with a preview that skips sign-up. That list exists only in demo mode. It starts with two sample tours: the short original, and a room-by-room tour of a real new-build home (sources in `src/lib/ontarioTour.ts`).

## Going live

See **[docs/SETUP.md](docs/SETUP.md)** for step-by-step instructions to set up Vercel (hosting), Supabase (database) and Twilio (texting).

## For developers

- Next.js (App Router) + TypeScript, no CSS framework. Design tokens live in `src/app/globals.css`.
- `src/lib/visits.ts` holds the visit rules (verify → approve → tour → check out, expiry, when the door code may be shown). Tests: `npm test`.
- `src/lib/store.ts` switches between an in-memory demo store and Supabase based on env vars. Schema: `supabase/schema.sql`.
- `src/lib/sms.ts` sends texts via Twilio's REST API when configured.
- The door code and the agent's phone number are never sent to a visitor's browser until that visitor is approved, and only during their window.
