import { NextResponse } from "next/server";
import { isAppwriteConfigured, seedAndMigrate } from "@/lib/appwrite";
import { localReset } from "@/lib/local-store";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    if (!isAppwriteConfigured()) {
      localReset();
      return NextResponse.json({
        source: "local",
        seeded: true,
        message: "Local memory reset with Al Saqiya + Bait Al Shaar orgs and issues.",
      });
    }

    const result = await seedAndMigrate();
    return NextResponse.json({ source: "appwrite", ...result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Seed failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
