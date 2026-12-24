# Project Update Workflow — SysInfo Command

Follow this repeatable checklist every time you make a change, fix, or feature update to **SysInfo Command**, and record every update **in sequence** inside `NOTE.md`.

---

## Standard Update Cycle

### 1. Plan & Scope the Change
- Define the exact goal in one sentence (for example: *"Add Sector filter to DSE share table"*).
- Decide which files should change and avoid editing unrelated working modules.
- Note any new environment variables needed (add blank placeholders to `.env.example`, never real secrets).

### 2. Create a Backup or Git Branch *(Recommended)*
```bash
git checkout -b update/short-feature-name
```
Or, if working directly on `main`, confirm your working tree is clean first:
```bash
git status
```

### 3. Implement the Update
- **Frontend UI & Widgets:** `src/components/widgets/`
- **Data Directories:** `src/data/newsDirectory.ts`, `src/data/videoDirectory.ts`
- **API Helper & Utilities:** `src/utils/`
- **Backend Routes & Feeds:** `server.ts`
- **Hosting Configs:** `netlify.toml`, `vercel.json`, `wrangler.toml`, `firebase.json`, `Dockerfile`, `render.yaml`, `railway.json`

### 4. Verify Locally (Type Check + Build)
Run these checks before logging or deploying:
```bash
npm run lint
npm run build
```
Optional runtime check:
```bash
npm run dev
```
Quickly verify affected screens and endpoints (such as `/api/health`, `/api/news`, `/api/market`, `/api/weather`, `/api/youtube`).

### 5. Log the Update Sequentially in `NOTE.md`
Every change must be appended to the **Sequential Update Log** at the bottom of `NOTE.md` with the next sequence number (`#001`, `#002`, `#003`, …) and current date/time.

#### Option A: Automatic CLI Logger (Recommended)
```bash
npm run log-note -- "Short title" "Summary of what changed and why" "src/file1.tsx, server.ts" "Added"
```
Arguments:
1. **Title** *(required)* — brief plain-English headline for the change
2. **Summary** *(required)* — 1–2 sentences describing what changed
3. **Files** *(optional)* — comma-separated list of modified/added files
4. **Type** *(optional)* — `Added`, `Updated`, `Fixed`, `Docs`, `Config`, or `Removed` (defaults to `Updated`)

#### Option B: Manual Entry
Copy the **Entry Template** inside `NOTE.md`, increment the `#NNN` sequence number, fill in the date (`YYYY-MM-DD HH:mm BST`), type, summary, files touched, and verification result, and append it at the end of the log (never overwrite or reorder older entries).

### 6. Commit & Push to Git
```bash
git add .
git commit -m "[#NNN] Short title of change"
git push
```
Using `[#NNN]` in the commit message keeps your Git history matched 1-to-1 with `NOTE.md`.

### 7. Redeploy & Smoke Check
- **Auto-deploy hosts** (Netlify, Vercel, Cloudflare Pages, Render, Railway): pushing to `main` triggers deployment automatically.
- **Firebase Hosting:**
  ```bash
  VITE_API_BASE_URL=https://YOUR-BACKEND-URL npm run build && firebase deploy --only hosting
  ```
- **VPS (Hostinger / Namecheap):**
  ```bash
  cd /var/www/sysinfo-command && git pull && npm install && npm run build && pm2 restart sysinfo-command
  ```
- **Post-deploy check:** Visit `/api/health`, test the changed feature, and confirm no console or server errors.

---

## Core Rules for `NOTE.md`

1. **Always append in sequence** (`#001`, `#002`, `#003`, …) — never skip numbers or delete old entries.
2. **Record real verification** — note whether `npm run lint` and `npm run build` passed.
3. **Never log secrets** — never paste API keys, tokens, or passwords into `NOTE.md` or commit messages.
4. **Keep entries concise & clear** — focus on *what* changed, *why*, and *which files* were touched so future updates are easy to trace.
