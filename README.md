# SmokeFree 2027

A private, offline-capable quit-smoking PWA. All data stays in your browser's `localStorage`.

## Run

```bash
npm install
npm run dev                      # development (service worker disabled)
npm run build && npm start       # production, with offline support
```

## Deploy to Vercel

Run `npx vercel --prod`, or push to GitHub and import the repository at vercel.com/new. No environment variables are needed.

## Install on your phone

Install **before** you start logging. On iPhone, the Home Screen app keeps its own storage, separate from Safari.

- **iPhone:** open the site in Safari, tap Share, then "Add to Home Screen".
- **Android:** open in Chrome and tap "Install".

If you already logged data in the browser, use Settings → Export, then Import inside the installed app.

## Structure

```
app/           layout.tsx, manifest.ts, page.tsx, globals.css
components/    screens, SOS modal, celebration, install banner
lib/           storage, stats, milestones, types
public/        sw.js, icons/
scripts/       make-icons.mjs
```
