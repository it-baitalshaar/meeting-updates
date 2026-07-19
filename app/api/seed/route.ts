import { NextResponse } from "next/server";
import { isAppwriteConfigured, seedIfEmpty } from "@/lib/appwrite";
import { SEED_TOPICS, SEED_UPDATES } from "@/lib/seed-data";
import { localReset } from "@/lib/local-store";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    if (!isAppwriteConfigured()) {
      localReset();
      return NextResponse.json({
        source: "local",
        seeded: true,
        message: "Local memory reset to seed data. Configure Appwrite for cloud persistence.",
      });
    }

    const result = await seedIfEmpty(SEED_TOPICS, SEED_UPDATES);
    return NextResponse.json({ source: "appwrite", ...result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Seed failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
