import { Client, Databases, ID, Permission, Query, Role, Storage } from "node-appwrite";
import type { MeetingUpdate, Topic, TopicId, TopicStatus } from "./types";
import { STATUS_LABELS } from "./types";

export function getEnv() {
  const endpoint = process.env.APPWRITE_ENDPOINT || "https://fra.cloud.appwrite.io/v1";
  const projectId = process.env.APPWRITE_PROJECT_ID || "";
  const apiKey = process.env.APPWRITE_API_KEY || "";
  const databaseId = process.env.APPWRITE_DATABASE_ID || "meeting_updates";
  const topicsCollectionId = process.env.APPWRITE_TOPICS_COLLECTION_ID || "topics";
  const updatesCollectionId = process.env.APPWRITE_UPDATES_COLLECTION_ID || "updates";
  const bucketId = process.env.APPWRITE_BUCKET_ID || "meeting_files";

  return {
    endpoint,
    projectId,
    apiKey,
    databaseId,
    topicsCollectionId,
    updatesCollectionId,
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

function mapTopic(doc: Record<string, unknown>): Topic {
  return {
    id: doc.topicId as TopicId,
    title: String(doc.title || ""),
    short: String(doc.short || ""),
    status: (doc.status as TopicStatus) || "hold",
    statusLabel: String(doc.statusLabel || STATUS_LABELS[(doc.status as TopicStatus) || "hold"]),
    icon: String(doc.icon || "•"),
    summary: String(doc.summary || ""),
    sortOrder: Number(doc.sortOrder || 0),
  };
}

function mapUpdate(doc: Record<string, unknown>): MeetingUpdate {
  return {
    id: String(doc.$id || doc.updateKey || ""),
    topicId: doc.topicId as TopicId,
    date: String(doc.date || ""),
    author: String(doc.author || "Team"),
    text: String(doc.text || ""),
    createdAt: String(doc.$createdAt || ""),
  };
}

export async function listTopics(): Promise<Topic[]> {
  const db = getDatabases();
  const { databaseId, topicsCollectionId } = getEnv();
  const res = await db.listDocuments(databaseId, topicsCollectionId, [Query.orderAsc("sortOrder"), Query.limit(100)]);
  return res.documents.map((d) => mapTopic(d as unknown as Record<string, unknown>));
}

export async function listUpdates(topicId?: TopicId): Promise<MeetingUpdate[]> {
  const db = getDatabases();
  const { databaseId, updatesCollectionId } = getEnv();
  const queries = [Query.orderDesc("date"), Query.limit(200)];
  if (topicId) queries.unshift(Query.equal("topicId", topicId));
  const res = await db.listDocuments(databaseId, updatesCollectionId, queries);
  return res.documents.map((d) => mapUpdate(d as unknown as Record<string, unknown>));
}

export async function createUpdate(input: {
  topicId: TopicId;
  date: string;
  author: string;
  text: string;
  status?: TopicStatus;
}): Promise<MeetingUpdate> {
  const db = getDatabases();
  const { databaseId, updatesCollectionId, topicsCollectionId } = getEnv();

  const doc = await db.createDocument(
    databaseId,
    updatesCollectionId,
    ID.unique(),
    {
      topicId: input.topicId,
      date: input.date,
      author: input.author,
      text: input.text,
    },
    [Permission.read(Role.any()), Permission.update(Role.any()), Permission.delete(Role.any())]
  );

  if (input.status) {
    const topics = await db.listDocuments(databaseId, topicsCollectionId, [
      Query.equal("topicId", input.topicId),
      Query.limit(1),
    ]);
    const topicDoc = topics.documents[0];
    if (topicDoc) {
      await db.updateDocument(databaseId, topicsCollectionId, topicDoc.$id, {
        status: input.status,
        statusLabel: STATUS_LABELS[input.status],
      });
    }
  }

  return mapUpdate(doc as unknown as Record<string, unknown>);
}

export async function seedIfEmpty(topics: Topic[], updates: MeetingUpdate[]) {
  const db = getDatabases();
  const { databaseId, topicsCollectionId, updatesCollectionId } = getEnv();

  const existing = await db.listDocuments(databaseId, topicsCollectionId, [Query.limit(1)]);
  if (existing.total > 0) {
    return { seeded: false, message: "Topics already exist — skipped seed." };
  }

  for (const t of topics) {
    await db.createDocument(
      databaseId,
      topicsCollectionId,
      ID.unique(),
      {
        topicId: t.id,
        title: t.title,
        short: t.short,
        status: t.status,
        statusLabel: t.statusLabel,
        icon: t.icon,
        summary: t.summary,
        sortOrder: t.sortOrder,
      },
      [Permission.read(Role.any()), Permission.update(Role.any()), Permission.delete(Role.any())]
    );
  }

  for (const u of updates) {
    await db.createDocument(
      databaseId,
      updatesCollectionId,
      ID.unique(),
      {
        topicId: u.topicId,
        date: u.date,
        author: u.author,
        text: u.text,
      },
      [Permission.read(Role.any()), Permission.update(Role.any()), Permission.delete(Role.any())]
    );
  }

  return { seeded: true, message: `Seeded ${topics.length} topics and ${updates.length} updates.` };
}

export { ID, Permission, Role, Query };
