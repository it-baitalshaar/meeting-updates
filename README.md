# Meeting Updater — Organizations & Issues

Next.js meeting tracker with **parent organizations**, invite-based auth, and movable issues, backed by Appwrite (Frankfurt).

## Model

```
Organization (folder)
  └── Issue / topic
        └── Updates (timeline)
```

| Role | Access |
|------|--------|
| **Platform admin** | Create orgs, invite anyone, seed data, see all orgs |
| **Org admin** | Invite/manage members for their org only |
| **Member** | View/edit only organizations they belong to |

## Auth flow

1. Admin invites a user (Admin panel → copy invite link).
2. User opens `/invite/[token]`, sets name + password (email verified via invite).
3. User signs in at `/login`.
4. Edits and updates are stamped with the signed-in user’s name (“Edited by …”).

## How to use

1. Sign in, then pick an **organization** in the sidebar.
2. Open an issue, or click **+ Add issue**.
3. **Move to…** reassigns an issue to another organization.
4. **+ Add update** appends notes (author is automatic).
5. Platform admins: **Admin** → create orgs / invite users; **Seed / migrate** for seed data.

## Local setup

```powershell
cd "D:\source\bait_al_shaar\meeting updates"
npm install
# Set PLATFORM_ADMIN_EMAIL + BOOTSTRAP_ADMIN_PASSWORD in .env.local
npm run setup:appwrite    # orgs, memberships, attribution fields
npm run bootstrap:admin   # creates platform admin account
npm run dev               # open /login
```

## Appwrite collections

| ID | Purpose |
|----|---------|
| `organizations` | Parent folders |
| `topics` | Issues (`orgId`, `updatedBy`, …) |
| `updates` | Timeline notes (`author`, `authorUserId`) |
| `memberships` | Org invites and roles |
| `meeting_files` | Voice recording uploads (optional) |

## Vercel env checklist

| Name | Value |
|------|--------|
| `APPWRITE_MEMBERSHIPS_COLLECTION_ID` | `memberships` |
| `PLATFORM_ADMIN_EMAIL` | Your admin email |
| `GROQ_API_KEY` | *(your Groq key — server only)* |

(Plus `APPWRITE_ENDPOINT`, `PROJECT_ID`, `API_KEY`, database/topics/updates/bucket IDs — see `.env.example`.)

Configure Appwrite Console SMTP if you want invite emails later; the admin UI always shows a **copyable invite link**.

Deploy under **your own** Vercel account; do not reuse another user’s token. Run `npm run setup:appwrite` and `npm run bootstrap:admin` once against the shared Appwrite project.
