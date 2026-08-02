import { NextRequest, NextResponse } from "next/server";
import { createUpdate, getTopicById, isAppwriteConfigured } from "@/lib/appwrite";
import { AuthError, canAccessOrg, requireUser } from "@/lib/auth";
import { localCreateUpdate } from "@/lib/local-store";
import type { TopicId, TopicStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const topicId = body.topicId as TopicId;
    const date = String(body.date || "").trim();
    const text = String(body.text || "").trim();
    const status = (body.status || undefined) as TopicStatus | undefined;

    if (!topicId || !date || !text) {
      return NextResponse.json({ error: "topicId, date, and text are required" }, { status: 400 });
    }

    if (!isAppwriteConfigured()) {
      const author = String(body.author || "Team").trim();
      const update = localCreateUpdate({ topicId, date, author, text, status });
      return NextResponse.json({ source: "local", update });
    }

    const user = await requireUser();
    const topic = await getTopicById(topicId);
    if (!topic) {
      return NextResponse.json({ error: "Issue not found" }, { status: 404 });
    }
    if (!canAccessOrg(user, topic.orgId)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const update = await createUpdate({
      topicId,
      date,
      author: user.name,
      authorUserId: user.id,
      text,
      status,
      attribution: { name: user.name, userId: user.id },
    });
    return NextResponse.json({ source: "appwrite", update });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    const message = error instanceof Error ? error.message : "Failed to save update";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
