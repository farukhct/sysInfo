# SysInfo Command

A full-stack real-time monitoring, market intelligence, weather, news, and video dashboard built with **React**, **TypeScript**, **Tailwind CSS**, **Vite**, and **Express**.

## Features

- **Overview Dashboard**: Configurable, reorderable widgets with layout presets (`Overview`, `Market`, `News`, `System`), dark/light themes, and persistent preferences saved in `localStorage`.
- **System Information & Resource Pulse**: Live host telemetry sampled from Node.js (`CPU %`, core count, load average, RAM, disk usage, uptime, platform, runtime memory, and active network interfaces) with SVG arc gauges, sparklines, and a utilization history chart.
- **World Clock**: Analog and digital Dhaka (`UTC+06`) clock paired with global timezones (`UTC`, `London`, `New York`, `Singapore`, `Tokyo`).
- **Weather Forecast (Open-Meteo)**: Current conditions, humidity, wind speed/direction, pressure, cloud cover, `°C`/`°F` toggle, 18-hour temperature curve, 7-day forecast, and city search.
- **Dhaka Stock Exchange (Share Market)**: Live-attempted DSE scraper with clearly labeled reference snapshot fallback, `DSEX` / `DS30` / `DSES` index cards, scrolling market ticker, top gainers & losers, sortable/searchable share table, personalized watchlist, DSE notices, and BSEC official links.
- **Global FX Rates**: Live USD and BDT cross exchange rates (with snapshot fallback).
- **Headlines & Media Directory**:
  - Live RSS feeds across **Bangladesh (English & বাংলা)**, **Legal & Judicial**, **Global Affairs**, **Market**, and **Technology**, with language toggle, source filter, live search, and printable digest.
  - **Media Directory** covering Bangladesh English & Bengali dailies (including notable digital-first shifts like Daily Sun and Bhorer Kagoj), Bangladesh TV & Radio stations, online/e-paper portals, Legal & Judicial outlets, Global Print newspapers, Global TV & Broadcast networks, Global Radio & Audio, and Digital & Wire Services.
- **Trending Videos & Watch Screen**:
  - Embedded YouTube player (`youtube-nocookie.com`) with an **Up Next** feed queue and direct URL/video ID loader.
  - Subscribed YouTube Atom RSS channel feeds (pre-seeded with Al Jazeera English, DW News, France 24 English, MKBHD, Veritasium, and Fireship) plus custom channel subscription management.
  - **Source Directory** spanning Bangladesh & Global Live Desks, Visual News & Photo Agencies, Learning & Education, Technology & AI, Entertainment & Vlogs, Independent Analysis, Films & Drama, and Art/Craft & Lifestyle, plus live-feed monitoring tips.
- **Quick Notes**: Local operational memos and checklists persisted in `localStorage`.
- **Reports & Desktop Companion**: Multi-sheet Excel (`.xlsx`) export, print/PDF-ready dashboard & headlines digests, and a downloadable Windows startup launcher (`SysInfo-Command-Startup.bat`).

## Project Structure

```text
server.ts                          # Express backend APIs + Vite middleware
src/
  App.tsx                          # Application shell, navigation, polling, print views
  index.css                        # Tailwind v4 dark variant, themes, print styles
  types/dashboard.ts               # Shared TypeScript interfaces
  data/
    newsDirectory.ts               # Categorized Bangladesh & global media directory
    videoDirectory.ts              # Categorized video desks, creators & monitoring tips
  utils/
    format.ts                      # Number, byte, uptime, temp & URL helpers
    preferences.ts                 # Defaults & localStorage persistence
    exportReports.ts               # Excel (.xlsx) & Windows startup .bat generator
  components/
    charts/                        # ArcGauge & Sparkline SVG components
    widgets/                       # Clock, System, Weather, Market, News, YouTube, Notes, Settings
```

## API Endpoints

| Route | Description |
| --- | --- |
| `GET /api/health` | Version, status, server time, and optional integration flags |
| `GET /api/system` | Live CPU, RAM, disk, load average, uptime, and network interfaces |
| `GET /api/weather?city=Dhaka` | Open-Meteo geocoding + current, hourly, and 7-day forecast |
| `GET /api/market?refresh=1` | DSE indices, quotes, gainers/losers, notices, and BSEC links |
| `GET /api/rates` | USD and BDT exchange rates |
| `GET /api/news` | Parsed & allowlisted RSS/Atom headlines across all categories |
| `GET /api/youtube?channels=...&q=...` | Public YouTube Atom RSS channel feeds (or YouTube Data API v3 when `YOUTUBE_API_KEY` is set) |

## Quick Start

```bash
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:3000`.

### Scripts

- `npm run dev` — Start Express + Vite dev server on port `3000`
- `npm run build` — Build frontend assets into `dist/`
- `npm run lint` — Run TypeScript type check (`tsc --noEmit`)
- `npm run start` — Start production server (`node server.ts`)

## Environment Variables

Copy `.env.example` to `.env`. External keys are optional — Open-Meteo weather, RSS news feeds, FX rates, and public YouTube Atom feeds work without API keys.

- `GEMINI_API_KEY` — Runtime platform secret (optional)
- `APP_URL` — Hosted app URL (optional)
- `YOUTUBE_API_KEY` — Enables server-side YouTube Data API v3 keyword search
- `OPENWEATHER_API_KEY` — Reserved optional OpenWeather key
- `WEATHERAPI_KEY` — Reserved optional WeatherAPI key
- `STOCKCHARTBD_TOKEN` — Reserved optional authenticated market feed token

Never commit `.env` or expose private keys in client code.

## Security & Data Safeguards

- All optional API keys remain strictly server-side in `process.env`.
- RSS feeds and YouTube channel IDs are validated against strict allowlists and regex checks (`/^UC[a-zA-Z0-9_-]{20,24}$/`).
- Outbound links and embedded YouTube video IDs (`/^[a-zA-Z0-9_-]{11}$/`) are sanitized before rendering; parsed HTML is stripped to plain text without raw HTML injection.

---

## Live Hosting & Deployment Guide

> **Architecture Note (Full-Stack App):** SysInfo Command includes both a **React/Vite frontend** (built into `dist/`) and an **Express backend** (`server.ts`) that serves `/api/health`, `/api/system`, `/api/weather`, `/api/market`, `/api/rates`, `/api/news`, and `/api/youtube`.
>
> - **All-in-one Node.js hosts** (Hostinger VPS / Node.js, Namecheap VPS / cPanel Node.js, Render, Railway, Google Cloud Run, DigitalOcean, Fly.io) run **both** the UI and `/api/*` together with no split configuration.
> - **Static/edge hosts** (Netlify, Vercel, Cloudflare Pages, Firebase Hosting, Namecheap shared Apache hosting) serve `dist/` globally. Deploy `server.ts` on any Node.js host, then connect the frontend using **either**:
>   1. `VITE_API_BASE_URL=https://YOUR-BACKEND-URL` at build time (and `ALLOWED_ORIGINS=https://YOUR-FRONTEND-URL` on the backend), **or**
>   2. Reverse-proxy rewrite rules (e.g., `netlify.toml`, `vercel.json`, `public/_redirects`).

### Ready-to-Use Deployment Files Included

| File | Purpose |
| --- | --- |
| `src/utils/api.ts` | Reads `VITE_API_BASE_URL` for split frontend/backend hosting |
| `netlify.toml` & `public/_redirects` | Netlify build settings, SPA fallback, and optional `/api/*` proxy |
| `vercel.json` | Vercel Vite preset and SPA rewrite rules |
| `wrangler.toml` & `public/_redirects` | Cloudflare Pages config and SPA fallback |
| `firebase.json` & `.firebaserc.example` | Firebase Hosting config, cache headers, and project alias template |
| `public/.htaccess` | Apache SPA rewrite rules for Namecheap / Hostinger shared hosting |
| `Dockerfile` & `.dockerignore` | Container build for Cloud Run, Fly.io, Railway, Render, and VPS Docker |
| `render.yaml` | One-click Render Web Service Blueprint |
| `railway.json` | Railway Nixpacks build & health-check config |

### Before You Deploy (All Platforms)

1. Push your project to a **GitHub** (or GitLab / Bitbucket) repository.
2. Verify the project passes checks locally:
   ```bash
   npm install
   npm run lint
   npm run build
   ```
3. Never commit `.env`. Configure environment variables in your hosting dashboard instead.
4. Set `NODE_ENV=production` on your Node.js server so `server.ts` serves `dist/` directly.
5. **Node.js runtime:** Use **Node.js 22+** (start command `npx tsx server.ts` works on Node 18/20/22).

---

### 1. Netlify

Config files included: `netlify.toml`, `public/_redirects`.

1. Sign in to [app.netlify.com](https://app.netlify.com) → **Add new site → Import an existing project** → choose your GitHub repo.
2. Netlify auto-detects `netlify.toml` (`npm run build`, publish `dist`, `NODE_VERSION=22`).
3. **Connect the Express backend (`/api/*`)** — choose one method:
   - **Proxy method (same-origin):** Uncomment the `/api/*` redirect block in `netlify.toml`, replace `YOUR-BACKEND-URL.onrender.com` with your Node.js backend URL, commit, and redeploy.
   - **Env var method (CORS):** Set `VITE_API_BASE_URL=https://YOUR-BACKEND-URL` in Netlify **Site configuration → Environment variables**, and set `ALLOWED_ORIGINS=https://your-site.netlify.app` on your Node.js backend.
4. Click **Deploy site**. Add a custom domain under **Domain management** for free automatic SSL.

---

### 2. Vercel

Config file included: `vercel.json`.

1. Sign in to [vercel.com](https://vercel.com) → **Add New → Project** → import your GitHub repository.
2. Vercel detects `vercel.json` (`framework: vite`, build `npm run build`, output `dist`).
3. **Connect the Express backend (`/api/*`)** — choose one method:
   - **Proxy method:** Add a rewrite entry above the catch-all in `vercel.json`:
     ```json
     { "source": "/api/:path*", "destination": "https://YOUR-BACKEND-URL/api/:path*" }
     ```
   - **Env var method (CORS):** Set `VITE_API_BASE_URL=https://YOUR-BACKEND-URL` under **Settings → Environment Variables**, and add `ALLOWED_ORIGINS=https://your-app.vercel.app` on your Node.js backend.
4. Click **Deploy**. Configure your domain under **Settings → Domains** for automatic HTTPS.

---

### 3. Cloudflare (Cloudflare Pages + DNS/Proxy)

Config files included: `wrangler.toml`, `public/_redirects`.

#### Option A: Cloudflare Pages (Git Integration or CLI)
1. Sign in to [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages → Create → Pages → Connect to Git**.
2. Select your repo and confirm:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Environment variable:** `NODE_VERSION=22` and `VITE_API_BASE_URL=https://YOUR-BACKEND-URL`
   *(Alternatively, deploy via CLI: `npx wrangler pages deploy dist` using `wrangler.toml`.)*
3. On your Node.js backend, set `ALLOWED_ORIGINS=https://your-project.pages.dev` (plus your custom domain).
4. Click **Save and Deploy**, then add your domain under **Custom domains**.

#### Option B: Cloudflare DNS/SSL in Front of a VPS or Cloud Backend
1. Host the full-stack app on Hostinger VPS, Namecheap VPS, Render, Railway, or Cloud Run.
2. Point your domain's **A** or **CNAME** record to your server in Cloudflare with **Proxied** enabled.
3. Under **SSL/TLS → Overview**, choose **Full (strict)** once your origin server has SSL enabled.

---

### 4. Hostinger

#### Option A: Hostinger VPS (Recommended — Full-Stack)
1. SSH into your VPS:
   ```bash
   ssh root@YOUR_VPS_IP
   ```
2. Install Node.js 22, Git, PM2, and Nginx:
   ```bash
   sudo apt update && sudo apt upgrade -y
   curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
   sudo apt install -y nodejs git nginx certbot python3-certbot-nginx
   sudo npm install -g pm2
   ```
3. Clone, configure, and build:
   ```bash
   git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git /var/www/sysinfo-command
   cd /var/www/sysinfo-command
   npm install
   cp .env.example .env
   nano .env   # set NODE_ENV=production and any optional keys
   npm run build
   ```
4. Start with PM2:
   ```bash
   NODE_ENV=production PORT=3000 pm2 start npx --name sysinfo-command -- tsx server.ts
   pm2 save
   pm2 startup
   ```
5. Reverse-proxy port `3000` with Nginx (`/etc/nginx/sites-available/sysinfo-command`):
   ```nginx
   server {
       listen 80;
       server_name yourdomain.com www.yourdomain.com;

       location / {
           proxy_pass http://127.0.0.1:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```
   ```bash
   sudo ln -s /etc/nginx/sites-available/sysinfo-command /etc/nginx/sites-enabled/
   sudo nginx -t && sudo systemctl reload nginx
   sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
   ```
6. To update later:
   ```bash
   cd /var/www/sysinfo-command && git pull && npm install && npm run build && pm2 restart sysinfo-command
   ```

#### Option B: Hostinger Managed Node.js Hosting (hPanel)
1. In **hPanel**, open **Advanced → Node.js** (or **Websites → Create Node.js App**).
2. Connect your GitHub repo (or upload project files without `node_modules`).
3. Set **Node.js version:** `22`, **Build command:** `npm run build`, **Start command:** `npx tsx server.ts`.
4. Add `NODE_ENV=production` and any optional keys under Environment Variables.
5. Deploy and verify `https://yourdomain.com/api/health` returns `{ "status": "ok" }`.

#### Option C: Hostinger Shared Hosting (Static Frontend Only)
1. Build locally with `VITE_API_BASE_URL=https://YOUR-BACKEND-URL npm run build`.
2. Upload the **contents** of `dist/` (including `.htaccess`) to `public_html/`.
3. Add `ALLOWED_ORIGINS=https://yourdomain.com` on your Node.js backend.

---

### 5. Firebase Hosting

Config files included: `firebase.json`, `.firebaserc.example`.

1. **Create a Firebase project**: Go to [console.firebase.google.com](https://console.firebase.google.com) and create a project.
2. **Install the Firebase CLI & sign in**:
   ```bash
   npm install -g firebase-tools
   firebase login
   ```
3. **Configure your project ID**:
   ```bash
   cp .firebaserc.example .firebaserc
   ```
   Replace `YOUR_FIREBASE_PROJECT_ID` inside `.firebaserc` with your actual Firebase Project ID.
4. **Build the frontend pointing to your Express backend**:
   ```bash
   VITE_API_BASE_URL=https://YOUR-BACKEND-URL npm run build
   ```
   *(Ensure `ALLOWED_ORIGINS=https://YOUR_PROJECT_ID.web.app,https://YOUR_PROJECT_ID.firebaseapp.com` is set on your Node.js backend, e.g., Google Cloud Run, Render, or Railway.)*
5. **Deploy to Firebase Hosting**:
   ```bash
   firebase deploy --only hosting
   ```
6. *(Optional — same-origin Cloud Run rewrite)*: If you deploy `server.ts` to **Google Cloud Run** in the same project, add a rewrite in `firebase.json` before `"source": "**"` so `/api/**` stays on your domain:
   ```json
   {
     "source": "/api/**",
     "run": { "serviceId": "sysinfo-command", "region": "asia-southeast1" }
   }
   ```
7. Attach a custom domain under **Firebase Console → Hosting → Add custom domain** for automatic SSL.

---

### 6. Namecheap

Namecheap supports three deployment options depending on your plan.

#### Option A: Namecheap Shared Hosting (cPanel — Static Frontend)
Config file included: `public/.htaccess` (copied automatically to `dist/.htaccess` during build).

1. Build locally pointing to your hosted Express backend:
   ```bash
   VITE_API_BASE_URL=https://YOUR-BACKEND-URL npm run build
   ```
2. Log in to **Namecheap → Dashboard → cPanel → File Manager**.
3. Open `public_html/` (enable **Settings → Show Hidden Files** so `.htaccess` is visible).
4. Upload the **contents** of your `dist/` folder (including `.htaccess`) into `public_html/`.
5. On your Node.js backend (e.g., Render, Railway, or VPS), add `ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com`.
6. Enable SSL via **cPanel → Namecheap SSL / AutoSSL**.

#### Option B: Namecheap cPanel "Setup Node.js App" (Stellar Plus / Business Plans)
1. In **cPanel**, open **Software → Setup Node.js App → Create Application**.
2. Settings:
   - **Node.js version:** `22.x` (or highest available `20.x+`)
   - **Application mode:** `Production`
   - **Application root:** `sysinfo-command`
   - **Application URL:** your domain
   - **Application startup file:** `server.ts` *(or a small `start.mjs` wrapper calling `tsx` if your cPanel host uses Node < 22.6)*
3. Upload your project files (excluding `node_modules`) into `~/sysinfo-command/`, then click **Run NPM Install**.
4. Via cPanel Terminal, build the frontend:
   ```bash
   cd ~/sysinfo-command && npm run build
   ```
5. Add `NODE_ENV=production` and any optional API keys in the **Environment Variables** section of the Node.js App screen, then click **Restart**.

#### Option C: Namecheap VPS (Full-Stack — Best Performance)
Follow the exact same SSH + Node.js 22 + PM2 + Nginx + Certbot steps listed in **Section 4, Option A (Hostinger VPS)**.

---

### 7. Other Platforms (All-in-One Full-Stack Hosting)

#### Render (`render.yaml` included)
1. Push your repo to GitHub.
2. In [render.com](https://render.com), click **New → Blueprint** (reads `render.yaml` automatically) or **New → Web Service** (`Build: npm install && npm run build`, `Start: npx tsx server.ts`).
3. Add any optional keys (`YOUTUBE_API_KEY`, `ALLOWED_ORIGINS`, etc.) under **Environment**.
4. Deploy — Render injects `PORT` and checks `/api/health`.

#### Railway (`railway.json` included)
1. In [railway.app](https://railway.app), click **New Project → Deploy from GitHub Repo**.
2. Railway automatically uses `railway.json` (`Build: npm install && npm run build`, `Start: npx tsx server.ts`, health check `/api/health`).
3. Add `NODE_ENV=production` and any optional keys under **Variables**.
4. Click **Settings → Networking → Generate Domain** (or connect a custom domain).

#### Google Cloud Run (`Dockerfile` included)
1. Deploy directly from source with the Google Cloud CLI:
   ```bash
   gcloud run deploy sysinfo-command \
     --source . \
     --region asia-southeast1 \
     --allow-unauthenticated \
     --set-env-vars NODE_ENV=production
   ```
2. Add optional secrets (`YOUTUBE_API_KEY`, `ALLOWED_ORIGINS`, etc.) in Cloud Run **Variables & Secrets**.

#### DigitalOcean App Platform
1. Connect GitHub → **Web Service** → Build: `npm run build` → Run: `npx tsx server.ts` → HTTP Port: `3000` (or injected `$PORT`).
2. Add `NODE_ENV=production` and any optional env vars, then deploy.

#### Fly.io
1. Run `fly launch` (automatically detects `Dockerfile`).
2. Set secrets with `fly secrets set NODE_ENV=production YOUTUBE_API_KEY=your_key`.
3. Deploy with `fly deploy`.

---

### Post-Deployment Checklist

- [ ] Visit `https://your-backend-domain/api/health` and confirm JSON returns `"status": "ok"`.
- [ ] If frontend and backend are on different domains, confirm `VITE_API_BASE_URL` matches the backend origin and `ALLOWED_ORIGINS` includes the frontend origin (no trailing slash).
- [ ] Confirm **System Info** displays live server telemetry.
- [ ] Confirm **Weather** loads Open-Meteo data and switches cities.
- [ ] Confirm **Headlines** loads RSS feeds (outlets that block datacenter IPs remain accessible via direct links in the **Media Directory** tab).
- [ ] Confirm **Share Market** loads DSE data or displays the labeled **DSE Reference Snapshot**.
- [ ] Confirm **Trending Videos** loads feeds and plays inline inside the Watch Screen.
- [ ] Confirm HTTPS is enabled so clipboard, Excel `.xlsx` downloads, and print/PDF digests work cleanly.


