import { readFileSync, existsSync } from "fs";
import { resolve } from "path";
import { Client, Databases, Query } from "node-appwrite";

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

const endpoint = process.env.APPWRITE_ENDPOINT;
const projectId = process.env.APPWRITE_PROJECT_ID;
const apiKey = process.env.APPWRITE_API_KEY;
const databaseId = process.env.APPWRITE_DATABASE_ID || "meeting_updates";
const topicsId = process.env.APPWRITE_TOPICS_COLLECTION_ID || "topics";
const updatesId = process.env.APPWRITE_UPDATES_COLLECTION_ID || "updates";

if (!projectId || !apiKey) {
  console.error("Missing APPWRITE_PROJECT_ID or APPWRITE_API_KEY");
  process.exit(1);
}

const client = new Client().setEndpoint(endpoint).setProject(projectId).setKey(apiKey);
const db = new Databases(client);

const topics = await db.listDocuments(databaseId, topicsId, [Query.limit(100)]);
const updates = await db.listDocuments(databaseId, updatesId, [Query.limit(100)]);

console.log(`project=${projectId}`);
console.log(`endpoint=${endpoint}`);
console.log(`topics=${topics.total}`);
console.log(`updates=${updates.total}`);
console.log(topics.total > 0 ? "SEED_OK" : "SEED_EMPTY");
