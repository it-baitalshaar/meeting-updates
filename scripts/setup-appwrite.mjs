/**
 * Creates Appwrite database, collections, attributes, and storage bucket.
 * Safe to re-run — adds organizations + topics.orgId for the org model.
 */
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";
import { Client, Databases, Storage, Permission, Role, IndexType } from "node-appwrite";

function loadEnvFile(file) {
  const path = resolve(process.cwd(), file);
  if (!existsSync(path)) return;
  const text = readFileSync(path, "utf8");
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const i = trimmed.indexOf("=");
    if (i === -1) continue;
    const key = trimmed.slice(0, i).trim();
    let val = trimmed.slice(i + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvFile(".env.local");
loadEnvFile(".env");

const endpoint = process.env.APPWRITE_ENDPOINT || "https://fra.cloud.appwrite.io/v1";
const projectId = process.env.APPWRITE_PROJECT_ID;
const apiKey = process.env.APPWRITE_API_KEY;
const databaseId = process.env.APPWRITE_DATABASE_ID || "meeting_updates";
const orgsId = process.env.APPWRITE_ORGS_COLLECTION_ID || "organizations";
const topicsId = process.env.APPWRITE_TOPICS_COLLECTION_ID || "topics";
const updatesId = process.env.APPWRITE_UPDATES_COLLECTION_ID || "updates";
const membershipsId = process.env.APPWRITE_MEMBERSHIPS_COLLECTION_ID || "memberships";
const bucketId = process.env.APPWRITE_BUCKET_ID || "meeting_files";

if (!projectId || !apiKey) {
  console.error("Missing APPWRITE_PROJECT_ID or APPWRITE_API_KEY in .env.local");
  process.exit(1);
}

const client = new Client().setEndpoint(endpoint).setProject(projectId).setKey(apiKey);
const databases = new Databases(client);
const storage = new Storage(client);

async function ensureDatabase() {
  try {
    await databases.get(databaseId);
    console.log("✓ Database exists:", databaseId);
  } catch {
    await databases.create(databaseId, "Meeting Updates");
    console.log("✓ Database created:", databaseId);
  }
}

async function ensureCollection(id, name) {
  try {
    await databases.getCollection(databaseId, id);
    console.log("✓ Collection exists:", id);
  } catch {
    await databases.createCollection(
      databaseId,
      id,
      name,
      [
        Permission.read(Role.any()),
        Permission.create(Role.any()),
        Permission.update(Role.any()),
        Permission.delete(Role.any()),
      ],
      false,
      true
    );
    console.log("✓ Collection created:", id);
  }
}

async function ensureStringAttr(collectionId, key, size, required = true) {
  try {
    await databases.createStringAttribute(databaseId, collectionId, key, size, required);
    console.log(`  + attr ${collectionId}.${key}`);
    await sleep(1000);
  } catch (e) {
    if (String(e.message || e).includes("already exists") || e.code === 409) {
      console.log(`  · attr ${collectionId}.${key} exists`);
    } else {
      throw e;
    }
  }
}

async function ensureIntegerAttr(collectionId, key, required = true) {
  try {
    await databases.createIntegerAttribute(databaseId, collectionId, key, required);
    console.log(`  + attr ${collectionId}.${key}`);
    await sleep(1000);
  } catch (e) {
    if (String(e.message || e).includes("already exists") || e.code === 409) {
      console.log(`  · attr ${collectionId}.${key} exists`);
    } else {
      throw e;
    }
  }
}

async function ensureIndex(collectionId, key, type, attrs) {
  try {
    await databases.createIndex(databaseId, collectionId, key, type, attrs);
    console.log(`  + index ${collectionId}.${key}`);
    await sleep(800);
  } catch (e) {
    if (String(e.message || e).includes("already exists") || e.code === 409) {
      console.log(`  · index ${collectionId}.${key} exists`);
    } else {
      console.warn(`  ! index ${collectionId}.${key}:`, e.message || e);
    }
  }
}

async function ensureBucket() {
  try {
    await storage.getBucket(bucketId);
    console.log("✓ Bucket exists:", bucketId);
  } catch {
    await storage.createBucket(
      bucketId,
      "Meeting Files",
      [
        Permission.read(Role.any()),
        Permission.create(Role.any()),
        Permission.update(Role.any()),
        Permission.delete(Role.any()),
      ],
      false,
      true,
      undefined,
      ["audio/*", "image/*", "application/pdf", "application/json"]
    );
    console.log("✓ Bucket created:", bucketId);
  }
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function main() {
  console.log("Setting up Appwrite at", endpoint);
  console.log("Project:", projectId);

  await ensureDatabase();
  await ensureCollection(orgsId, "Organizations");
  await ensureCollection(topicsId, "Topics");
  await ensureCollection(updatesId, "Updates");
  await ensureCollection(membershipsId, "Memberships");

  console.log("Attributes: organizations");
  await ensureStringAttr(orgsId, "orgId", 64);
  await ensureStringAttr(orgsId, "name", 128);
  await ensureStringAttr(orgsId, "short", 256);
  await ensureStringAttr(orgsId, "icon", 16);
  await ensureIntegerAttr(orgsId, "sortOrder");
  await ensureIndex(orgsId, "idx_orgId", IndexType.Unique, ["orgId"]);
  await ensureIndex(orgsId, "idx_org_sort", IndexType.Key, ["sortOrder"]);

  console.log("Attributes: topics");
  await ensureStringAttr(topicsId, "topicId", 64);
  await ensureStringAttr(topicsId, "orgId", 64, false); // optional for migration of old docs
  await ensureStringAttr(topicsId, "title", 128);
  await ensureStringAttr(topicsId, "short", 256);
  await ensureStringAttr(topicsId, "status", 32);
  await ensureStringAttr(topicsId, "statusLabel", 64);
  await ensureStringAttr(topicsId, "icon", 16);
  await ensureStringAttr(topicsId, "summary", 2000);
  await ensureStringAttr(topicsId, "decision", 5000, false);
  await ensureStringAttr(topicsId, "decisionBy", 128, false);
  await ensureStringAttr(topicsId, "updatedBy", 128, false);
  await ensureStringAttr(topicsId, "updatedByUserId", 64, false);
  await ensureStringAttr(topicsId, "updatedAt", 64, false);
  await ensureIntegerAttr(topicsId, "sortOrder");
  await ensureIndex(topicsId, "idx_topicId", IndexType.Unique, ["topicId"]);
  await ensureIndex(topicsId, "idx_org", IndexType.Key, ["orgId"]);
  await ensureIndex(topicsId, "idx_sort", IndexType.Key, ["sortOrder"]);

  console.log("Attributes: updates");
  await ensureStringAttr(updatesId, "topicId", 64);
  await ensureStringAttr(updatesId, "date", 32);
  await ensureStringAttr(updatesId, "author", 128);
  await ensureStringAttr(updatesId, "authorUserId", 64, false);
  await ensureStringAttr(updatesId, "text", 5000);
  await ensureIndex(updatesId, "idx_topic", IndexType.Key, ["topicId"]);
  await ensureIndex(updatesId, "idx_date", IndexType.Key, ["date"]);

  console.log("Attributes: memberships");
  await ensureStringAttr(membershipsId, "email", 256);
  await ensureStringAttr(membershipsId, "userId", 64, false);
  await ensureStringAttr(membershipsId, "orgId", 64);
  await ensureStringAttr(membershipsId, "role", 32);
  await ensureStringAttr(membershipsId, "status", 32);
  await ensureStringAttr(membershipsId, "inviteToken", 128);
  await ensureStringAttr(membershipsId, "invitedByUserId", 64, false);
  await ensureStringAttr(membershipsId, "name", 128, false);
  await ensureIndex(membershipsId, "idx_email", IndexType.Key, ["email"]);
  await ensureIndex(membershipsId, "idx_userId", IndexType.Key, ["userId"]);
  await ensureIndex(membershipsId, "idx_org", IndexType.Key, ["orgId"]);
  await ensureIndex(membershipsId, "idx_inviteToken", IndexType.Unique, ["inviteToken"]);

  console.log("Waiting for attributes to settle…");
  await sleep(4000);

  await ensureBucket();

  console.log("\nDone. Next: npm run bootstrap:admin  (then npm run dev)");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
