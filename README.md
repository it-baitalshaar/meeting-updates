# Meeting Updater — Organizations & Issues

Next.js meeting tracker with **parent organizations** and movable issues, backed by Appwrite (Frankfurt).

## Model

```
Organization (folder)
  └── Issue / topic
        └── Updates (timeline)
```

| Organization | Seeded issues |
|--------------|---------------|
| **Al Saqiya Trading** | Etisalat, Router, ERP, Server, Firewall |
| **Bait Al Shaar** | Device upgrades (Essa & Aamir), Aamir’s laptop → Usman |

## How to use

1. Pick an **organization** in the sidebar.
2. Open an issue, or click **+ Add issue** (choose org, title, summary).
3. **Move to…** reassigns an issue to another organization.
4. **+ Add update** appends notes to an issue’s timeline.
5. **Seed / migrate** creates orgs, backfills `orgId` on old topics, and adds missing Bait Al Shaar issues.

## Voice → transcript

1. Click **Voice** in the toolbar.
2. **Start recording** → speak → **Stop**.
3. **Transcribe & summarize** (Whisper `whisper-large-v3-turbo` + Llama `llama-3.3-70b-versatile`).
4. Edit summary and/or transcript, pick org/issue, choose what to save, **Save as meeting update**.

Server env: `GROQ_API_KEY` (also add in Vercel for production). Rotate if shared in chat.

Audio is optionally stored in the Appwrite `meeting_files` bucket when Appwrite is configured.

## Local setup

```powershell
cd "D:\source\bait_al_shaar\meeting updates"
npm install
npm run setup:appwrite    # adds organizations collection + topics.orgId
npm run dev               # then click Seed / migrate
```

## Appwrite collections

| ID | Purpose |
|----|---------|
| `organizations` | Parent folders |
| `topics` | Issues (`orgId`, `topicId`, …) |
| `updates` | Timeline notes |
| `meeting_files` | Voice recording uploads (optional) |

## Vercel env checklist

Same as before, plus optional:

| Name | Value |
|------|--------|
| `APPWRITE_ORGS_COLLECTION_ID` | `organizations` |
| `GROQ_API_KEY` | *(your Groq key — server only)* |

(Plus `APPWRITE_ENDPOINT`, `PROJECT_ID`, `API_KEY`, database/topics/updates/bucket IDs — see `.env.example`.)

Deploy under **your own** Vercel account; do not reuse another user’s token. Run `npm run setup:appwrite` and **Seed / migrate** once against the shared Appwrite project.
