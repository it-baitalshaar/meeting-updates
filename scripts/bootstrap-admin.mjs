/**
 * Create or promote the platform admin user.
 * Usage: npm run bootstrap:admin
 * Requires PLATFORM_ADMIN_EMAIL and BOOTSTRAP_ADMIN_PASSWORD in .env.local
 */
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";
import { Client, ID, Query, Users } from "node-appwrite";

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
const email = (process.env.PLATFORM_ADMIN_EMAIL || "").trim().toLowerCase();
const password = process.env.BOOTSTRAP_ADMIN_PASSWORD || "";
const name = process.env.BOOTSTRAP_ADMIN_NAME || "Platform Admin";

if (!projectId || !apiKey) {
  console.error("Missing APPWRITE_PROJECT_ID or APPWRITE_API_KEY");
  process.exit(1);
}
if (!email || !password) {
  console.error("Set PLATFORM_ADMIN_EMAIL and BOOTSTRAP_ADMIN_PASSWORD in .env.local");
  process.exit(1);
}
if (password.length < 8) {
  console.error("BOOTSTRAP_ADMIN_PASSWORD must be at least 8 characters");
  process.exit(1);
}

const client = new Client().setEndpoint(endpoint).setProject(projectId).setKey(apiKey);
const users = new Users(client);

async function main() {
  const existing = await users.list([Query.equal("email", email), Query.limit(1)]);
  let userId;
  if (existing.total > 0 && existing.users[0]) {
    userId = existing.users[0].$id;
    await users.updatePassword(userId, password);
    await users.updateName(userId, name);
    console.log("Updated existing user:", email);
  } else {
    const created = await users.create(ID.unique(), email, undefined, password, name);
    userId = created.$id;
    console.log("Created user:", email);
  }

  await users.updateEmailVerification(userId, true);
  const prefs = await users.getPrefs(userId);
  await users.updatePrefs(userId, { ...prefs, globalRole: "platform_admin" });
  console.log("Platform admin ready. Sign in at /login with", email);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
