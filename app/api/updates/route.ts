import { NextRequest, NextResponse } from "next/server";
import { createUpdate, isAppwriteConfigured } from "@/lib/appwrite";
import { localCreateUpdate } from "@/lib/local-store";
import type { TopicId, TopicStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const topicId = body.topicId as TopicId;
    const date = String(body.date || "").trim();
    const author = String(body.author || "Team").trim();
    const text = String(body.text || "").trim();
    const status = (body.status || undefined) as TopicStatus | undefined;
    const pin = process.env.MEETING_APP_PIN;

    if (pin && body.pin !== pin) {
      return NextResponse.json({ error: "Invalid PIN" }, { status: 401 });
    }

    if (!topicId || !date || !text) {
      return NextResponse.json({ error: "topicId, date, and text are required" }, { status: 400 });
    }

    if (!isAppwriteConfigured()) {
      const update = localCreateUpdate({ topicId, date, author, text, status });
      return NextResponse.json({ source: "local", update });
    }

    const update = await createUpdate({ topicId, date, author, text, status });
    return NextResponse.json({ source: "appwrite", update });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to save update";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
