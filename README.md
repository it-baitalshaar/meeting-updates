# Meeting Updater — Al Saqiya Trading

Deploy-ready Next.js app for technical meeting updates, backed by Appwrite (Frankfurt).

**Status:** Appwrite schema + seed are ready. Build passes. Deploy under **your own** Vercel account (do not reuse another user’s CLI login or token).

## Topics

1. Etisalat Migration  
2. Router / Network  
3. ERP (Odoo vs ERPNext vs Ours)  
4. Server Procurement  
5. Technical Issues (Sharafudheen firewall)

## Local setup

```powershell
cd "D:\source\bait_al_shaar\meeting updates"
npm install
npm run setup:appwrite   # only if Appwrite DB/collections not created yet
npm run build
npm run dev              # http://localhost:3000
```

`.env.local` (local only — never commit) needs Appwrite vars. See `.env.example`.

Click **Seed data** once if the overview is empty.

---

## Deploy to Vercel (new / different account)

Local project linkage (`.vercel/`) is **not** committed. Any previous account’s OIDC/token was removed from this repo’s env files.

**Do not reuse another account’s `VERCEL_TOKEN` or stay logged into someone else’s CLI session.**

### 1) Sign in as the deploying user

```powershell
cd "D:\source\bait_al_shaar\meeting updates"

# If another account was logged in on this machine:
npx vercel logout

# Log in as YOU
npx vercel login
```

Or set **your own** token in the shell (not in the repo):

```powershell
$env:VERCEL_TOKEN = "your_token_from_vercel_account_settings"
```

### 2) Create / import the project

Suggested name: `alsaqiya-meeting-updater` (the folder name has a space — invalid as a Vercel project name).

**Dashboard:** Import the Git repo (or upload) → Framework **Next.js** → create project under your team.

**CLI:**

```powershell
npx vercel link --yes --project alsaqiya-meeting-updater
```

### 3) Set Appwrite env vars (Production + Preview + Development)

| Name | Value |
|------|--------|
| `APPWRITE_ENDPOINT` | `https://fra.cloud.appwrite.io/v1` |
| `APPWRITE_PROJECT_ID` | `6a5c95f0000c65767a80` |
| `APPWRITE_API_KEY` | *(server API key from Appwrite — ask the project owner)* |
| `APPWRITE_DATABASE_ID` | `meeting_updates` |
| `APPWRITE_TOPICS_COLLECTION_ID` | `topics` |
| `APPWRITE_UPDATES_COLLECTION_ID` | `updates` |
| `APPWRITE_BUCKET_ID` | `meeting_files` |
| `MEETING_APP_PIN` | *(optional)* |

### 4) Deploy

```powershell
npx vercel --prod
```

Or click **Deploy** in the Vercel dashboard.

### 5) After go-live

1. Open the live URL → **Seed data** only if topics are empty (already seeded in Appwrite).
2. Appwrite Console → **Settings → Platforms → Web** → add your Vercel domain.

---

## Appwrite resources

| Resource | ID |
|----------|-----|
| Database | `meeting_updates` |
| Collection | `topics` |
| Collection | `updates` |
| Storage bucket | `meeting_files` |

## Security

- Appwrite API key stays in server env / API routes only — never in the browser.
- Do not commit `.env.local`, `.vercel/`, or any `VERCEL_TOKEN`.
- Each deployer uses their own Vercel login/token.

## Voice recording

**Coming Soon** — will use the `meeting_files` bucket for audio and attach transcripts to topic updates.
