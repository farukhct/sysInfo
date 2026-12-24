# Project Notes — SysInfo Command

Operational notes, changelog, and reminders for maintaining and extending **SysInfo Command**.

## Current Version Notes (v2.0)

- Migrated the supplied Python NiceGUI prototype (`app.py`, `config.yaml`) into a React + TypeScript + Express web dashboard.
- Replaced brittle theme inversion CSS with semantic CSS variables and Tailwind CSS v4 `@custom-variant dark`.
- Added multi-sheet Excel (`.xlsx`) export and print-ready PDF stylesheets for both the full dashboard and the Daily Headlines Digest.
- Added downloadable `SysInfo-Command-Startup.bat` helper for launching the dashboard automatically with Windows (`shell:startup`).

## Headlines Section Notes

- Live RSS aggregation pulls from allowlisted feeds across **Bangladesh (English & বাংলা)**, **Legal & Judicial**, **Global Affairs**, **Market**, and **Technology**.
- Some feeds may occasionally be unreachable, paywalled, or rate-limited from cloud hosts (for example: Reuters, AP, Bloomberg Law, Law360, Lexology, FT, or select domestic portals). Those outlets remain accessible in the **Media Directory** tab with direct portal links and live RSS status indicators (`(count)` vs `(portal only)`).
- Notable Bangladesh print-to-digital shifts tracked in the directory:
  - **Daily Sun**: Ended hard-copy printing in late 2024; digital-first online model.
  - **Bhorer Kagoj**: Halted print edition in January 2025; active online.

## Trending Videos Section Notes

- Renamed from **Trading Videos** to **Trending Videos** across navigation, widget titles, and preferences.
- Includes an embedded **Watch Screen** using `https://www.youtube-nocookie.com/embed/{id}` with an **Up Next** queue and custom YouTube URL / 11-character ID loader.
- Legacy single placeholder channel ID (`UCo8b_5V-0O9V0Q7T7w_kK3w`) stored in older browser `localStorage` sessions is automatically migrated to the verified default trending feeds (Al Jazeera English, DW News, France 24 English, MKBHD, Veritasium, and Fireship).
- **Regional Locks**: Certain 24/7 global streams (such as BBC News, CNN, or Sky News) may restrict embedded YouTube playback by region. Use the **Direct Live Page** links inside the Source Directory when a stream is blocked in the player.
- **Concurrent Dhaka Live Events**: During unscheduled press briefings or High Court updates, Somoy TV, Jamuna TV, and Channel 24 often launch separate live streams alongside their main 24/7 feed.

## Data Persistence & Caching

- **Client-side (`localStorage`)**:
  - `sysinfo_command_prefs_v2` — Theme, temperature unit, city, refresh interval, watchlist, widget order/visibility, preset, and subscribed YouTube channels.
  - `sysinfo_command_notes_v2` — Quick notes and operational memos.
- **Server-side in-memory TTL cache (`server.ts`)**:
  - Weather: `10 min`
  - News RSS: `10 min`
  - FX Rates: `20 min`
  - DSE Market: `5 min` live / `2 min` snapshot fallback
  - YouTube Channel Atom feeds: `15 min`

## Market Data Caveat

- `GET /api/market` attempts a live read from `www.dsebd.org`. When DSE is outside trading hours, unreachable, or changes markup, the API returns a clearly labeled **DSE Reference Snapshot** so the dashboard stays functional without misleading status labels.

## Future Enhancement Ideas

- Optional cloud sync (e.g., Firestore or PostgreSQL) for cross-device watchlists, notes, and widget layouts.
- Authenticated `STOCKCHARTBD_TOKEN` integration for intraday charting and historical DSE candles.
- Scheduled automated email/PDF market briefings.

---

## Sequential Update Log (Always Append in Order)

Use `WORKFLOW.md` for the full update process. Add new entries at the **bottom** with the next `#NNN` sequence number—either automatically with:

```bash
npm run log-note -- "Short title" "Summary of change" "file1, file2" "Added"
```

or manually using this template:

```markdown
### #NNN — YYYY-MM-DD HH:mm BST — Short Title
- **Type:** Added | Updated | Fixed | Docs | Config | Removed
- **Summary:** Brief description of what changed and why.
- **Files:** file1, file2
- **Verification:** npm run lint && npm run build (pass/fail)
```

---

### #001 — 2026-12-23 — Initial SysInfo Command v2.0 Web Application
- **Type:** Added
- **Summary:** Built the full-stack React + TypeScript + Express dashboard from the supplied NiceGUI prototype (`app.py`, `config.yaml`) and visual references: live system telemetry (CPU, RAM, disk, uptime, network interfaces), world clocks, Open-Meteo weather with 18h curve and 7-day forecast, DSE market dashboard (DSEX/DS30/DSES, movers, watchlist, notices, BSEC links), FX rates, RSS news (Bangla/English), YouTube feeds, Quick Notes, Excel (`.xlsx`) export, print/PDF digests, dual dark/light themes, widget customization, and Windows startup launcher (`.bat`).
- **Files:** `server.ts`, `index.html`, `metadata.json`, `.env.example`, `package.json`, `src/index.css`, `src/App.tsx`, `src/types/dashboard.ts`, `src/utils/*`, `src/components/charts/*`, `src/components/widgets/*`
- **Verification:** `compile_applet` and `tsc --noEmit` passed; replaced `window.open` with anchor navigation in YouTube search.

### #002 — 2026-12-23 — Expanded Headlines: Bangladesh, Legal & Judicial, Global PR
- **Type:** Updated
- **Summary:** Updated the Headlines section and backend RSS allowlist with Bangladesh English & Bengali dailies, Legal & Judicial research outlets (JURIST, Global Legal Monitor, Justice Info, The Guardian Law, Law360), Global Current Affairs & PR feeds (BBC, Al Jazeera, NYT, Financial Times), and a filterable Media Directory covering print-shift notes (Daily Sun, Bhorer Kagoj), Bangladesh TV, radio, and online/e-paper portals.
- **Files:** `server.ts`, `src/types/dashboard.ts`, `src/data/newsDirectory.ts`, `src/components/widgets/NewsWidget.tsx`
- **Verification:** `compile_applet` and `tsc --noEmit` passed; dev server restarted.

### #003 — 2026-12-23 — Expanded Headlines: Global Print, TV, Radio & Wire Services
- **Type:** Updated
- **Summary:** Added major global print newspapers, broadcast TV networks, NPR/BBC radio, and digital/wire services (Yomiuri Shimbun, Asahi Shimbun, Dainik Bhaskar, People's Daily, Dainik Jagran, Ouest-France, Daily Mail, WSJ, The Guardian World, TRT World/Haber, i24NEWS, FOX, NBC, CBS, CNN, NPR, El País, Forbes, Time, Reuters, AP) to the Headlines RSS feeds and Media Directory, with multilingual labels and filter support.
- **Files:** `server.ts`, `src/data/newsDirectory.ts`, `src/components/widgets/NewsWidget.tsx`
- **Verification:** `compile_applet` and `tsc --noEmit` passed; dev server restarted.

### #004 — 2026-12-23 — Renamed to Trending Videos with Watch Screen & Source Directory
- **Type:** Updated
- **Summary:** Renamed "Trading Videos" to "Trending Videos" across the app, added an inline YouTube Watch Screen (`youtube-nocookie.com/embed`) with an Up Next queue and URL/ID loader, seeded verified default trending channel feeds (migrating the legacy placeholder ID in `localStorage`), and added a categorized Bangladesh & Global video Source Directory with live-feed monitoring tips.
- **Files:** `src/App.tsx`, `src/utils/preferences.ts`, `src/data/videoDirectory.ts`, `src/components/widgets/YouTubeWidget.tsx`
- **Verification:** `compile_applet` and `tsc --noEmit` passed.

### #005 — 2026-12-23 — Added Project Documentation (README.md & NOTE.md)
- **Type:** Docs
- **Summary:** Created `README.md` with full feature overview, structure, API routes, setup, env vars, and safeguards, and created `NOTE.md` with operational notes, caveats, caching durations, and future enhancement ideas.
- **Files:** `README.md`, `NOTE.md`
- **Verification:** Documentation created cleanly.

### #006 — 2026-12-23 — Multi-Platform Hosting Configs & Deployment Guides
- **Type:** Config
- **Summary:** Added `VITE_API_BASE_URL` frontend routing (`src/utils/api.ts`), strict `ALLOWED_ORIGINS` CORS and graceful shutdown (`server.ts`), deployment configs for Netlify, Vercel, Cloudflare Pages, Firebase Hosting, Namecheap/Hostinger shared & VPS hosting, Render, Railway, Cloud Run/Docker, DigitalOcean, and Fly.io, and updated step-by-step hosting guidelines in `README.md`.
- **Files:** `src/utils/api.ts`, `src/App.tsx`, `server.ts`, `.env.example`, `netlify.toml`, `vercel.json`, `wrangler.toml`, `firebase.json`, `.firebaserc.example`, `public/_redirects`, `public/.htaccess`, `Dockerfile`, `.dockerignore`, `render.yaml`, `railway.json`, `README.md`
- **Verification:** `npm run build`, `compile_applet`, and `tsc --noEmit` passed; confirmed `dist/_redirects` and `dist/.htaccess` generated.

### #007 — 2026-12-23 — Established Project Update Workflow & Sequential Logger
- **Type:** Docs
- **Summary:** Added `WORKFLOW.md` defining the repeatable change/verify/log/commit/deploy cycle, created `scripts/log-note.mjs` with `npm run log-note` to append numbered entries safely to `NOTE.md`, and backfilled the complete chronological Sequential Update Log (`#001`–`#007`).
- **Files:** `WORKFLOW.md`, `scripts/log-note.mjs`, `package.json`, `NOTE.md`
- **Verification:** `node --check scripts/log-note.mjs`, `compile_applet`, and `tsc --noEmit` passed.

