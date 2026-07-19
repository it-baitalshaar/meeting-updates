# Meeting Updater — Al Saqiya Trading

Deploy-ready Next.js app for technical meeting updates, backed by Appwrite (Frankfurt).

**Status:** Local Appwrite schema + seed are ready. Build passes. Deploy to Vercel yourself when ready.

## Topics

1. Etisalat Migration  
2. Router / Network  
3. ERP (Odoo vs ERPNext vs Ours)  
4. Server Procurement  
5. Technical Issues (Sharafudheen firewall)

## One-time local setup (already done on this machine)

```powershell
cd "D:\source\bait_al_shaar\meeting updates"
npm install
npm run setup:appwrite   # creates DB / collections / bucket
npm run build
npm run dev              # http://localhost:3000
```

Then click **Seed data** once (or `POST /api/seed`) if topics are empty.

`.env.local` must include:

- `APPWRITE_ENDPOINT=https://fra.cloud.appwrite.io/v1`
- `APPWRITE_PROJECT_ID=6a5c95f0000c65767a80`
- `APPWRITE_API_KEY=` *(your server key — already set locally; do not commit)*

## Deploy to Vercel (you do this)

Suggested project name: `alsaqiya-meeting-updater` (folder name has a space and is invalid as a Vercel name).

### Option A — Dashboard

1. Push this folder to GitHub (or import the directory in Vercel).
2. Create a new Vercel project → Framework: **Next.js**.
3. In **Settings → Environment Variables**, add every variable below for **Production**, **Preview**, and **Development**.
4. Deploy.
5. Open the live URL → click **Seed data** once if the overview is empty.
6. In Appwrite Console → **Settings → Platforms → Web**, add your Vercel domain (e.g. `alsaqiya-meeting-updater.vercel.app` and `*.vercel.app` if needed).

### Option B — CLI

```powershell
cd "D:\source\bait_al_shaar\meeting updates"
npx vercel login
npx vercel link --yes --project alsaqiya-meeting-updater
# Add env vars in the Vercel dashboard (recommended), then:
npx vercel --prod
```

## Exact env vars checklist (paste into Vercel)

| Name | Value |
|------|--------|
| `APPWRITE_ENDPOINT` | `https://fra.cloud.appwrite.io/v1` |
| `APPWRITE_PROJECT_ID` | `6a5c95f0000c65767a80` |
| `APPWRITE_API_KEY` | *(paste from your Appwrite API key — server key with Databases + Storage)* |
| `APPWRITE_DATABASE_ID` | `meeting_updates` |
| `APPWRITE_TOPICS_COLLECTION_ID` | `topics` |
| `APPWRITE_UPDATES_COLLECTION_ID` | `updates` |
| `APPWRITE_BUCKET_ID` | `meeting_files` |
| `MEETING_APP_PIN` | *(optional — leave empty unless you want a write PIN)* |

Redeploy after changing env vars.

## Appwrite resources (created by setup)

| Resource | ID |
|----------|-----|
| Database | `meeting_updates` |
| Collection | `topics` |
| Collection | `updates` |
| Storage bucket | `meeting_files` |

## Security

- API key is used only in Next.js API routes / `scripts/setup-appwrite.mjs` — never in the browser.
- Do not commit `.env.local`.
- If an API key was shared in chat, rotate it in the Appwrite console.

## Voice recording

**Coming Soon** — will use the `meeting_files` bucket for audio and attach transcripts to topic updates.
