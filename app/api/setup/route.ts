import { NextResponse } from "next/server";
import { getEnv, isAppwriteConfigured } from "@/lib/appwrite";

export const dynamic = "force-dynamic";

/** Health / config check (never returns the API key). */
export async function GET() {
  const env = getEnv();
  return NextResponse.json({
    configured: isAppwriteConfigured(),
    endpoint: env.endpoint,
    projectId: env.projectId ? `${env.projectId.slice(0, 4)}…` : "",
    databaseId: env.databaseId,
    topicsCollectionId: env.topicsCollectionId,
    updatesCollectionId: env.updatesCollectionId,
    bucketId: env.bucketId,
    hasApiKey: Boolean(env.apiKey),
  });
}
