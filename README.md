# luna ✦ cycle diary

A private, offline-first, Y2K-styled cycle tracking PWA built as a personal gift. All data stays on-device (IndexedDB) — no accounts, no servers, no analytics.

## Run it locally

```bash
npm install
npm run dev
```

Open the printed `localhost` URL in a browser.

## Run the tests

```bash
npx vitest run
```

Covers the cycle-prediction logic in `src/lib/predictions.ts`, including irregular-cycle and manual-override edge cases.

## Build for production

```bash
npm run build
npm run preview
```

## Installing on a phone (recommended way to actually use it)

1. Deploy the `dist/` folder to any static host (Netlify, Vercel, GitHub Pages, Cloudflare Pages — all have free tiers), **or** run `npm run build && npm run preview -- --host` on a computer on the same Wi-Fi and open the shown network URL from the phone's browser.
2. On iPhone (Safari): open the site → Share → **Add to Home Screen**.
3. On Android (Chrome): open the site → menu (⋮) → **Add to Home screen** / **Install app**.
4. It then behaves like a normal app icon and works offline.

## What's implemented (MVP)

- Onboarding (name, optional last period + average cycle length, optional PIN)
- PIN lock on open
- Daily logging: period day + flow, mood, symptoms, free note (fully editable/deletable)
- Home dashboard: orbit cycle-wheel, phase mascot, rotating gentle note during period days
- Predictions based on the user's **own rolling average cycle length** (not a fixed 28 days), shown as a range once 2+ cycles are logged, with an irregular-cycle flag
- Calendar view with period / predicted / fertile / ovulation color coding
- Insights: cycle length chart, average length, most logged symptoms
- Settings: name, dark mode, reminders toggle, PIN management, manual overrides for cycle/luteal/period length and the irregular-cycle thresholds, editable "gentle reminder" notes, JSON export/import, full data reset

## Not yet built (see the original master prompt for the full stretch list)

- Local push notifications (toggle exists in settings but isn't wired to the OS notification API yet)
- Partner view
- Themeable sub-styles beyond the current chrome/holographic look
- PDF export for a doctor's visit
