import { Client, Databases, ID, Permission, Query, Role, Storage } from "node-appwrite";
import type { MeetingUpdate, Organization, OrgId, Topic, TopicId, TopicStatus } from "./types";
import { DEFAULT_ORG_ID, STATUS_LABELS } from "./types";
import { SEED_ORGS, SEED_TOPICS, SEED_UPDATES, slugifyTopicId } from "./seed-data";

export function getEnv() {
  const endpoint = process.env.APPWRITE_ENDPOINT || "https://fra.cloud.appwrite.io/v1";
  const projectId = process.env.APPWRITE_PROJECT_ID || "";
  const apiKey = process.env.APPWRITE_API_KEY || "";
  const databaseId = process.env.APPWRITE_DATABASE_ID || "meeting_updates";
  const orgsCollectionId = process.env.APPWRITE_ORGS_COLLECTION_ID || "organizations";
  const topicsCollectionId = process.env.APPWRITE_TOPICS_COLLECTION_ID || "topics";
  const updatesCollectionId = process.env.APPWRITE_UPDATES_COLLECTION_ID || "updates";
  const membershipsCollectionId = process.env.APPWRITE_MEMBERSHIPS_COLLECTION_ID || "memberships";
  const bucketId = process.env.APPWRITE_BUCKET_ID || "meeting_files";

  return {
    endpoint,
    projectId,
    apiKey,
    databaseId,
    orgsCollectionId,
    topicsCollectionId,
    updatesCollectionId,
    membershipsCollectionId,
    bucketId,
  };
}

export function isAppwriteConfigured() {
  const { projectId, apiKey } = getEnv();
  return Boolean(projectId && apiKey && !projectId.includes("your_project"));
}

export function createAdminClient() {
  const { endpoint, projectId, apiKey } = getEnv();
  if (!projectId || !apiKey) {
    throw new Error("Appwrite is not configured. Set APPWRITE_PROJECT_ID and APPWRITE_API_KEY.");
  }
  return new Client().setEndpoint(endpoint).setProject(projectId).setKey(apiKey);
}

export function getDatabases() {
  return new Databases(createAdminClient());
}

export function getStorage() {
  return new Storage(createAdminClient());
}

const perms = () => [
  Permission.read(Role.any()),
  Permission.update(Role.any()),
  Permission.delete(Role.any()),
];

function mapOrg(doc: Record<string, unknown>): Organization {
  return {
    id: String(doc.orgId || doc.$id || "") as OrgId,
    name: String(doc.name || ""),
    short: String(doc.short || ""),
    icon: String(doc.icon || "📁"),
    sortOrder: Number(doc.sortOrder || 0),
  };
}

function mapTopic(doc: Record<string, unknown>): Topic {
  return {
    id: String(doc.topicId || ""),
    orgId: String(doc.orgId || DEFAULT_ORG_ID) as OrgId,
    title: String(doc.title || ""),
    short: String(doc.short || ""),
    status: (doc.status as TopicStatus) || "hold",
    statusLabel: String(doc.statusLabel || STATUS_LABELS[(doc.status as TopicStatus) || "hold"]),
    icon: String(doc.icon || "•"),
    summary: String(doc.summary || ""),
    decision: String(doc.decision || ""),
    decisionBy: String(doc.decisionBy || ""),
    sortOrder: Number(doc.sortOrder || 0),
    docId: String(doc.$id || ""),
    updatedBy: String(doc.updatedBy || ""),
    updatedByUserId: String(doc.updatedByUserId || ""),
    updatedAt: String(doc.updatedAt || ""),
  };
}

function mapUpdate(doc: Record<string, unknown>): MeetingUpdate {
  return {
    id: String(doc.$id || ""),
    topicId: String(doc.topicId || ""),
    date: String(doc.date || ""),
    author: String(doc.author || "Team"),
    authorUserId: String(doc.authorUserId || ""),
    text: String(doc.text || ""),
    createdAt: String(doc.$createdAt || ""),
  };
}

export type Attribution = {
  name: string;
  userId: string;
};

function attributionPatch(who?: Attribution): Record<string, string> {
  if (!who) return {};
  return {
    updatedBy: who.name.slice(0, 128),
    updatedByUserId: who.userId.slice(0, 64),
    updatedAt: new Date().toISOString(),
  };
}

export async function listOrganizations(orgIds?: OrgId[]): Promise<Organization[]> {
  const db = getDatabases();
  const { databaseId, orgsCollectionId } = getEnv();
  try {
    const res = await db.listDocuments(databaseId, orgsCollectionId, [
      Query.orderAsc("sortOrder"),
      Query.limit(100),
    ]);
    let orgs = res.documents.map((d) => mapOrg(d as unknown as Record<string, unknown>));
    if (orgIds) {
      const allowed = new Set(orgIds);
      orgs = orgs.filter((o) => allowed.has(o.id));
    }
    return orgs;
  } catch {
    const seed = [...SEED_ORGS];
    if (!orgIds) return seed;
    const allowed = new Set(orgIds);
    return seed.filter((o) => allowed.has(o.id));
  }
}

export async function createOrganization(input: {
  name: string;
  short?: string;
  icon?: string;
  orgId?: string;
}): Promise<Organization> {
  const db = getDatabases();
  const { databaseId, orgsCollectionId } = getEnv();
  const name = input.name.trim();
  if (!name) throw new Error("Organization name is required");

  let orgId = (input.orgId || slugifyTopicId(name) || "org").slice(0, 64);
  const existing = await db.listDocuments(databaseId, orgsCollectionId, [
    Query.equal("orgId", orgId),
    Query.limit(1),
  ]);
  if (existing.total > 0) {
    orgId = `${orgId}-${Date.now().toString(36).slice(-4)}`;
  }

  const siblings = await db.listDocuments(databaseId, orgsCollectionId, [
    Query.orderDesc("sortOrder"),
    Query.limit(1),
  ]);
  const nextSort = siblings.documents[0]
    ? Number((siblings.documents[0] as { sortOrder?: number }).sortOrder || 0) + 1
    : 1;

  const doc = await db.createDocument(
    databaseId,
    orgsCollectionId,
    ID.unique(),
    {
      orgId,
      name,
      short: (input.short || name).trim().slice(0, 256),
      icon: (input.icon || "📁").trim().slice(0, 16),
      sortOrder: nextSort,
    },
    perms()
  );
  return mapOrg(doc as unknown as Record<string, unknown>);
}

export async function updateOrganization(
  orgId: OrgId,
  input: { name?: string; short?: string; icon?: string }
): Promise<Organization> {
  const db = getDatabases();
  const { databaseId, orgsCollectionId } = getEnv();
  const found = await db.listDocuments(databaseId, orgsCollectionId, [
    Query.equal("orgId", orgId),
    Query.limit(1),
  ]);
  const doc = found.documents[0];
  if (!doc) throw new Error("Organization not found");

  const patch: Record<string, string | number> = {};
  if (input.name !== undefined) patch.name = input.name.trim().slice(0, 128);
  if (input.short !== undefined) patch.short = input.short.trim().slice(0, 256);
  if (input.icon !== undefined) patch.icon = input.icon.trim().slice(0, 16);
  const updated = await db.updateDocument(databaseId, orgsCollectionId, doc.$id, patch);
  return mapOrg(updated as unknown as Record<string, unknown>);
}

export async function listTopics(orgId?: OrgId | OrgId[]): Promise<Topic[]> {
  const db = getDatabases();
  const { databaseId, topicsCollectionId } = getEnv();
  const queries = [Query.orderAsc("sortOrder"), Query.limit(200)];
  if (Array.isArray(orgId)) {
    if (!orgId.length) return [];
    queries.unshift(Query.equal("orgId", orgId));
  } else if (orgId) {
    queries.unshift(Query.equal("orgId", orgId));
  }
  const res = await db.listDocuments(databaseId, topicsCollectionId, queries);
  return res.documents.map((d) => mapTopic(d as unknown as Record<string, unknown>));
}

export async function listUpdates(topicId?: TopicId | TopicId[]): Promise<MeetingUpdate[]> {
  const db = getDatabases();
  const { databaseId, updatesCollectionId } = getEnv();
  const queries = [Query.orderDesc("date"), Query.limit(500)];
  if (Array.isArray(topicId)) {
    if (!topicId.length) return [];
    queries.unshift(Query.equal("topicId", topicId));
  } else if (topicId) {
    queries.unshift(Query.equal("topicId", topicId));
  }
  const res = await db.listDocuments(databaseId, updatesCollectionId, queries);
  return res.documents.map((d) => mapUpdate(d as unknown as Record<string, unknown>));
}

async function findTopicDoc(topicId: TopicId) {
  const db = getDatabases();
  const { databaseId, topicsCollectionId } = getEnv();
  const topics = await db.listDocuments(databaseId, topicsCollectionId, [
    Query.equal("topicId", topicId),
    Query.limit(1),
  ]);
  return topics.documents[0] || null;
}

export async function createUpdate(input: {
  topicId: TopicId;
  date: string;
  author: string;
  authorUserId?: string;
  text: string;
  status?: TopicStatus;
  attribution?: Attribution;
}): Promise<MeetingUpdate> {
  const db = getDatabases();
  const { databaseId, updatesCollectionId } = getEnv();

  const payload: Record<string, string> = {
    topicId: input.topicId,
    date: input.date,
    author: input.author,
    text: input.text,
  };
  if (input.authorUserId) payload.authorUserId = input.authorUserId;

  const doc = await db.createDocument(
    databaseId,
    updatesCollectionId,
    ID.unique(),
    payload,
    perms()
  );

  if (input.status || input.attribution) {
    const topicDoc = await findTopicDoc(input.topicId);
    if (topicDoc) {
      const patch: Record<string, string> = { ...attributionPatch(input.attribution) };
      if (input.status) {
        patch.status = input.status;
        patch.statusLabel = STATUS_LABELS[input.status];
      }
      await db.updateDocument(databaseId, getEnv().topicsCollectionId, topicDoc.$id, patch);
    }
  }

  return mapUpdate(doc as unknown as Record<string, unknown>);
}

export async function createTopic(input: {
  orgId: OrgId;
  title: string;
  short?: string;
  summary?: string;
  icon?: string;
  status?: TopicStatus;
  attribution?: Attribution;
}): Promise<Topic> {
  const db = getDatabases();
  const { databaseId, topicsCollectionId } = getEnv();
  const status = input.status || "progress";
  let topicId = slugifyTopicId(input.title);

  const existing = await db.listDocuments(databaseId, topicsCollectionId, [
    Query.equal("topicId", topicId),
    Query.limit(1),
  ]);
  if (existing.total > 0) {
    topicId = `${topicId}-${Date.now().toString(36).slice(-4)}`;
  }

  const siblings = await db.listDocuments(databaseId, topicsCollectionId, [
    Query.equal("orgId", input.orgId),
    Query.orderDesc("sortOrder"),
    Query.limit(1),
  ]);
  const nextSort = siblings.documents[0]
    ? Number((siblings.documents[0] as { sortOrder?: number }).sortOrder || 0) + 1
    : 1;

  const doc = await db.createDocument(
    databaseId,
    topicsCollectionId,
    ID.unique(),
    {
      topicId,
      orgId: input.orgId,
      title: input.title.trim(),
      short: (input.short || input.title).trim().slice(0, 256),
      status,
      statusLabel: STATUS_LABELS[status],
      icon: input.icon || "📝",
      summary: (input.summary || input.short || input.title).trim().slice(0, 2000),
      decision: "",
      decisionBy: "",
      sortOrder: nextSort,
      ...attributionPatch(input.attribution),
    },
    perms()
  );

  return mapTopic(doc as unknown as Record<string, unknown>);
}

export async function updateTopicFields(
  topicId: TopicId,
  input: {
    decision?: string;
    decisionBy?: string;
    status?: TopicStatus;
    attribution?: Attribution;
  }
): Promise<Topic> {
  const db = getDatabases();
  const { databaseId, topicsCollectionId } = getEnv();
  const topicDoc = await findTopicDoc(topicId);
  if (!topicDoc) throw new Error("Issue not found");

  const patch: Record<string, string> = { ...attributionPatch(input.attribution) };
  if (input.decision !== undefined) {
    patch.decision = input.decision.slice(0, 5000);
  }
  if (input.decisionBy !== undefined) {
    patch.decisionBy = input.decisionBy.slice(0, 128);
  }
  if (input.status) {
    patch.status = input.status;
    patch.statusLabel = STATUS_LABELS[input.status];
  }
  if (!Object.keys(patch).length) {
    return mapTopic(topicDoc as unknown as Record<string, unknown>);
  }

  const updated = await db.updateDocument(databaseId, topicsCollectionId, topicDoc.$id, patch);
  return mapTopic(updated as unknown as Record<string, unknown>);
}

export async function moveTopic(
  topicId: TopicId,
  orgId: OrgId,
  attribution?: Attribution
): Promise<Topic> {
  const db = getDatabases();
  const { databaseId, topicsCollectionId } = getEnv();
  const topicDoc = await findTopicDoc(topicId);
  if (!topicDoc) throw new Error("Issue not found");

  const siblings = await db.listDocuments(databaseId, topicsCollectionId, [
    Query.equal("orgId", orgId),
    Query.orderDesc("sortOrder"),
    Query.limit(1),
  ]);
  const nextSort = siblings.documents[0]
    ? Number((siblings.documents[0] as { sortOrder?: number }).sortOrder || 0) + 1
    : 1;

  const updated = await db.updateDocument(databaseId, topicsCollectionId, topicDoc.$id, {
    orgId,
    sortOrder: nextSort,
    ...attributionPatch(attribution),
  });

  return mapTopic(updated as unknown as Record<string, unknown>);
}

export async function getTopicById(topicId: TopicId): Promise<Topic | null> {
  const doc = await findTopicDoc(topicId);
  return doc ? mapTopic(doc as unknown as Record<string, unknown>) : null;
}

async function ensureOrgDocs() {
  const db = getDatabases();
  const { databaseId, orgsCollectionId } = getEnv();
  const existing = await db.listDocuments(databaseId, orgsCollectionId, [Query.limit(50)]);
  const have = new Set(
    existing.documents.map((d) => String((d as { orgId?: string }).orgId || ""))
  );

  for (const org of SEED_ORGS) {
    if (have.has(org.id)) continue;
    await db.createDocument(
      databaseId,
      orgsCollectionId,
      ID.unique(),
      {
        orgId: org.id,
        name: org.name,
        short: org.short,
        icon: org.icon,
        sortOrder: org.sortOrder,
      },
      perms()
    );
  }
}

async function ensureTopic(topic: Topic) {
  const db = getDatabases();
  const { databaseId, topicsCollectionId } = getEnv();
  const found = await findTopicDoc(topic.id);
  if (found) {
    const currentOrg = String((found as { orgId?: string }).orgId || "");
    const patch: Record<string, string> = {};
    if (!currentOrg) {
      patch.orgId = topic.orgId || DEFAULT_ORG_ID;
    }
    const currentDecision = String((found as { decision?: string }).decision || "");
    if (!currentDecision && topic.decision) {
      patch.decision = topic.decision;
    }
    const currentBy = String((found as { decisionBy?: string }).decisionBy || "");
    if (!currentBy && topic.decisionBy) {
      patch.decisionBy = topic.decisionBy;
    }
    if (Object.keys(patch).length) {
      await db.updateDocument(databaseId, topicsCollectionId, found.$id, patch);
    }
    return { created: false };
  }

  await db.createDocument(
    databaseId,
    topicsCollectionId,
    ID.unique(),
    {
      topicId: topic.id,
      orgId: topic.orgId,
      title: topic.title,
      short: topic.short,
      status: topic.status,
      statusLabel: topic.statusLabel,
      icon: topic.icon,
      summary: topic.summary,
      decision: topic.decision || "",
      decisionBy: topic.decisionBy || "",
      sortOrder: topic.sortOrder,
    },
    perms()
  );
  return { created: true };
}

async function migrateTopicsMissingOrgId() {
  const db = getDatabases();
  const { databaseId, topicsCollectionId } = getEnv();
  const all = await db.listDocuments(databaseId, topicsCollectionId, [Query.limit(200)]);
  let migrated = 0;
  for (const doc of all.documents) {
    const orgId = (doc as { orgId?: string }).orgId;
    if (!orgId) {
      const topicId = String((doc as { topicId?: string }).topicId || "");
      const seed = SEED_TOPICS.find((t) => t.id === topicId);
      await db.updateDocument(databaseId, topicsCollectionId, doc.$id, {
        orgId: seed?.orgId || DEFAULT_ORG_ID,
      });
      migrated += 1;
    }
  }
  return migrated;
}

async function ensureUpdatesForSeed() {
  const db = getDatabases();
  const { databaseId, updatesCollectionId } = getEnv();
  let created = 0;
  const byTopic = new Map<string, typeof SEED_UPDATES>();
  for (const u of SEED_UPDATES) {
    const list = byTopic.get(u.topicId) || [];
    list.push(u);
    byTopic.set(u.topicId, list);
  }
  for (const [topicId, list] of byTopic) {
    const existing = await db.listDocuments(databaseId, updatesCollectionId, [
      Query.equal("topicId", topicId),
      Query.limit(1),
    ]);
    if (existing.total > 0) continue;
    for (const u of list) {
      await db.createDocument(
        databaseId,
        updatesCollectionId,
        ID.unique(),
        { topicId: u.topicId, date: u.date, author: u.author, text: u.text },
        perms()
      );
      created += 1;
    }
  }
  return created;
}

/** Idempotent seed + migrate for orgs model. */
export async function seedAndMigrate() {
  await ensureOrgDocs();
  const migrated = await migrateTopicsMissingOrgId();

  let topicsCreated = 0;
  for (const t of SEED_TOPICS) {
    const r = await ensureTopic(t);
    if (r.created) topicsCreated += 1;
  }

  const updatesCreated = await ensureUpdatesForSeed();

  return {
    seeded: true,
    message: `Orgs ready. Migrated ${migrated} topic(s) to orgId. Created ${topicsCreated} issue(s), ${updatesCreated} update(s).`,
    migrated,
    topicsCreated,
    updatesCreated,
  };
}

export { ID, Permission, Role, Query };
