import { NextRequest, NextResponse } from "next/server";
import {
  createTopic,
  isAppwriteConfigured,
  listOrganizations,
  listTopics,
  listUpdates,
  moveTopic,
} from "@/lib/appwrite";
import {
  localCreateTopic,
  localGetMeta,
  localListOrgs,
  localListTopics,
  localListUpdates,
  localMoveTopic,
} from "@/lib/local-store";
import { MEETING_META } from "@/lib/seed-data";
import type { OrgId, TopicStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    if (!isAppwriteConfigured()) {
      return NextResponse.json({
        source: "local",
        configured: false,
        meta: localGetMeta(),
        organizations: localListOrgs(),
        topics: localListTopics(),
        updates: localListUpdates(),
      });
    }

    const [organizations, topics, updates] = await Promise.all([
      listOrganizations(),
      listTopics(),
      listUpdates(),
    ]);

    return NextResponse.json({
      source: "appwrite",
      configured: true,
      meta: {
        ...MEETING_META,
        lastMeetingDate: updates[0]?.date || MEETING_META.lastMeetingDate,
      },
      organizations,
      topics,
      updates,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load topics";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/** Create a new issue under an organization. */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const orgId = String(body.orgId || "").trim() as OrgId;
    const title = String(body.title || "").trim();
    const short = String(body.short || "").trim();
    const summary = String(body.summary || "").trim();
    const icon = String(body.icon || "📝").trim();
    const status = (body.status || "progress") as TopicStatus;
    const pin = process.env.MEETING_APP_PIN;

    if (pin && body.pin !== pin) {
      return NextResponse.json({ error: "Invalid PIN" }, { status: 401 });
    }
    if (!orgId || !title) {
      return NextResponse.json({ error: "orgId and title are required" }, { status: 400 });
    }

    if (!isAppwriteConfigured()) {
      const topic = localCreateTopic({ orgId, title, short, summary, icon, status });
      return NextResponse.json({ source: "local", topic });
    }

    const topic = await createTopic({ orgId, title, short, summary, icon, status });
    return NextResponse.json({ source: "appwrite", topic });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create issue";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/** Move an issue to another organization. Body: { topicId, orgId } */
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const topicId = String(body.topicId || "").trim();
    const orgId = String(body.orgId || "").trim() as OrgId;
    const pin = process.env.MEETING_APP_PIN;

    if (pin && body.pin !== pin) {
      return NextResponse.json({ error: "Invalid PIN" }, { status: 401 });
    }
    if (!topicId || !orgId) {
      return NextResponse.json({ error: "topicId and orgId are required" }, { status: 400 });
    }

    if (!isAppwriteConfigured()) {
      const topic = localMoveTopic(topicId, orgId);
      return NextResponse.json({ source: "local", topic });
    }

    const topic = await moveTopic(topicId, orgId);
    return NextResponse.json({ source: "appwrite", topic });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to move issue";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
