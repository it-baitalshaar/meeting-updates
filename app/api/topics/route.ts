import { NextResponse } from "next/server";
import { isAppwriteConfigured, listTopics, listUpdates } from "@/lib/appwrite";
import { localGetMeta, localListTopics, localListUpdates } from "@/lib/local-store";
import { MEETING_META } from "@/lib/seed-data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    if (!isAppwriteConfigured()) {
      return NextResponse.json({
        source: "local",
        configured: false,
        meta: localGetMeta(),
        topics: localListTopics(),
        updates: localListUpdates(),
      });
    }

    const [topics, updates] = await Promise.all([listTopics(), listUpdates()]);
    return NextResponse.json({
      source: "appwrite",
      configured: true,
      meta: {
        ...MEETING_META,
        lastMeetingDate: updates[0]?.date || MEETING_META.lastMeetingDate,
      },
      topics,
      updates,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load topics";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
