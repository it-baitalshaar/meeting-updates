/**
 * Runs org seed + migration against Appwrite using .env.local
 * (avoids needing a running Next server).
 */
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";

function loadEnvFile(file) {
  const path = resolve(process.cwd(), file);
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const i = trimmed.indexOf("=");
    const key = trimmed.slice(0, i).trim();
    let val = trimmed.slice(i + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvFile(".env.local");

// Use dynamic import of compiled path — call via next isn't available.
// Instead duplicate thin call through tsx or use node-appwrite inline.

import { Client, Databases, ID, Permission, Query, Role } from "node-appwrite";

const endpoint = process.env.APPWRITE_ENDPOINT;
const projectId = process.env.APPWRITE_PROJECT_ID;
const apiKey = process.env.APPWRITE_API_KEY;
const databaseId = process.env.APPWRITE_DATABASE_ID || "meeting_updates";
const orgsId = process.env.APPWRITE_ORGS_COLLECTION_ID || "organizations";
const topicsId = process.env.APPWRITE_TOPICS_COLLECTION_ID || "topics";
const updatesId = process.env.APPWRITE_UPDATES_COLLECTION_ID || "updates";

const SEED_ORGS = [
  { id: "al-saqiya", name: "Al Saqiya Trading", short: "Telecom · network · ERP · server · firewall", icon: "🏢", sortOrder: 1 },
  { id: "bait-al-shaar", name: "Bait Al Shaar", short: "Devices · handovers · IT ops", icon: "🏠", sortOrder: 2 },
];

const SEED_TOPICS = [
  { id: "etisalat", orgId: "al-saqiya", title: "Etisalat Migration", short: "Cloud Talk plan · email license gap", status: "review", statusLabel: "Under Review", icon: "📡", sortOrder: 1, summary: "New Etisalat Cloud Talk plan at AED 1,475/month (excl. VAT).", decision: "", decisionBy: "" },
  { id: "router", orgId: "al-saqiya", title: "Router / Network", short: "In-house upgrade decision", status: "done", statusLabel: "Decision Made", icon: "🔀", sortOrder: 2, summary: "Linksys Velop WRT Pro 7 or Ruijie EG105G-P-V3 — in-house.", decision: "Proceed with Linksys Velop WRT Pro 7 (LN6001) or Ruijie EG105G-P-V3 — configure in-house, not via vendor install.", decisionBy: "Aamir (IT) / Mr. Abdulla" },
  { id: "erp", orgId: "al-saqiya", title: "ERP — Odoo vs ERPNext vs Ours", short: "Quotes + build progress", status: "progress", statusLabel: "In Progress", icon: "📦", sortOrder: 3, summary: "Building Our ERP with Cursor; vendor quotes on file.", decision: "", decisionBy: "" },
  { id: "server", orgId: "al-saqiya", title: "Server Procurement", short: "Quotes on file — decide after router", status: "hold", statusLabel: "On Hold", icon: "🖥️", sortOrder: 4, summary: "Abu Alsudais / Unity quotes retained.", decision: "Deferred — decide after router upgrade is complete.", decisionBy: "" },
  { id: "firewall", orgId: "al-saqiya", title: "Sharafudheen — Firewall / Downloads", short: "WhatsApp & email file blocks", status: "blocked", statusLabel: "Still Open", icon: "🛡️", sortOrder: 5, summary: "Firewall blocks WhatsApp/email downloads.", decision: "", decisionBy: "" },
  { id: "device-upgrades-essa-aamir", orgId: "bait-al-shaar", title: "Device upgrades — Essa & Aamir", short: "Hardware refresh for Essa and Aamir", status: "progress", statusLabel: "In Progress", icon: "💻", sortOrder: 1, summary: "Plan and execute device upgrades for Essa and Aamir.", decision: "", decisionBy: "" },
  { id: "laptop-handover-usman", orgId: "bait-al-shaar", title: "Aamir's laptop → Usman", short: "Handover to new engineer Usman", status: "review", statusLabel: "Under Review", icon: "🔄", sortOrder: 2, summary: "Aamir's laptop handed over to Usman — backup/wipe and asset update.", decision: "", decisionBy: "" },
];

const SEED_UPDATES = [
  { topicId: "device-upgrades-essa-aamir", date: "2026-07-19", author: "Aamir", text: "Logged device upgrade track for Essa and Aamir under Bait Al Shaar. Next: confirm specs and procurement path." },
  { topicId: "laptop-handover-usman", date: "2026-07-19", author: "Aamir", text: "Aamir's laptop will be handed over to new engineer Usman. Need backup/wipe checklist and asset reassignment." },
];

const client = new Client().setEndpoint(endpoint).setProject(projectId).setKey(apiKey);
const db = new Databases(client);
const perms = [Permission.read(Role.any()), Permission.update(Role.any()), Permission.delete(Role.any())];

async function main() {
  console.log("Seeding/migrating project", projectId);

  const orgs = await db.listDocuments(databaseId, orgsId, [Query.limit(50)]);
  const haveOrg = new Set(orgs.documents.map((d) => d.orgId));
  for (const org of SEED_ORGS) {
    if (haveOrg.has(org.id)) {
      console.log("· org exists", org.id);
      continue;
    }
    await db.createDocument(databaseId, orgsId, ID.unique(), {
      orgId: org.id, name: org.name, short: org.short, icon: org.icon, sortOrder: org.sortOrder,
    }, perms);
    console.log("+ org", org.id);
  }

  const allTopics = await db.listDocuments(databaseId, topicsId, [Query.limit(200)]);
  let migrated = 0;
  for (const doc of allTopics.documents) {
    if (!doc.orgId) {
      const seed = SEED_TOPICS.find((t) => t.id === doc.topicId);
      await db.updateDocument(databaseId, topicsId, doc.$id, { orgId: seed?.orgId || "al-saqiya" });
      migrated++;
    }
  }
  console.log("migrated orgId on", migrated, "topics");

  const byId = new Map(allTopics.documents.map((d) => [d.topicId, d]));
  // refresh after migrate
  const topicsNow = await db.listDocuments(databaseId, topicsId, [Query.limit(200)]);
  const haveTopic = new Set(topicsNow.documents.map((d) => d.topicId));

  let decisionBackfill = 0;
  for (const doc of topicsNow.documents) {
    const seed = SEED_TOPICS.find((t) => t.id === doc.topicId);
    if (!seed) continue;
    const patch = {};
    if (seed.decision && !doc.decision) patch.decision = seed.decision;
    if (seed.decisionBy && !doc.decisionBy) patch.decisionBy = seed.decisionBy;
    if (!Object.keys(patch).length) continue;
    await db.updateDocument(databaseId, topicsId, doc.$id, patch);
    decisionBackfill++;
    console.log("+ decision fields", doc.topicId);
  }
  console.log("decision backfill=", decisionBackfill);

  for (const t of SEED_TOPICS) {
    if (haveTopic.has(t.id)) {
      console.log("· topic exists", t.id);
      continue;
    }
    await db.createDocument(databaseId, topicsId, ID.unique(), {
      topicId: t.id, orgId: t.orgId, title: t.title, short: t.short,
      status: t.status, statusLabel: t.statusLabel, icon: t.icon, summary: t.summary,
      decision: t.decision || "",
      decisionBy: t.decisionBy || "",
      sortOrder: t.sortOrder,
    }, perms);
    console.log("+ topic", t.id);
  }

  for (const u of SEED_UPDATES) {
    const existing = await db.listDocuments(databaseId, updatesId, [Query.equal("topicId", u.topicId), Query.limit(1)]);
    if (existing.total > 0) {
      console.log("· updates exist for", u.topicId);
      continue;
    }
    await db.createDocument(databaseId, updatesId, ID.unique(), {
      topicId: u.topicId, date: u.date, author: u.author, text: u.text,
    }, perms);
    console.log("+ update", u.topicId);
  }

  const finalOrgs = await db.listDocuments(databaseId, orgsId, [Query.limit(50)]);
  const finalTopics = await db.listDocuments(databaseId, topicsId, [Query.limit(200)]);
  console.log("DONE orgs=", finalOrgs.total, "topics=", finalTopics.total);
  for (const o of finalOrgs.documents) {
    const n = finalTopics.documents.filter((t) => t.orgId === o.orgId).length;
    console.log(`  ${o.orgId}: ${n} issues`);
  }
}

main().catch((e) => {
  console.error(e.message || e);
  process.exit(1);
});
