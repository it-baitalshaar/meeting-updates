import { NextRequest, NextResponse } from "next/server";
import {
  createTopic,
  isAppwriteConfigured,
  listOrganizations,
  listTopics,
  listUpdates,
  moveTopic,
  updateTopicFields,
} from "@/lib/appwrite";
import {
  localCreateTopic,
  localGetMeta,
  localListOrgs,
  localListTopics,
  localListUpdates,
  localMoveTopic,
  localUpdateTopic,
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

/**
 * PATCH:
 * - Move: { topicId, orgId }
 * - Edit decision/status: { topicId, decision?, status? } (no orgId, or action: "update")
 */
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const topicId = String(body.topicId || "").trim();
    const pin = process.env.MEETING_APP_PIN;

    if (pin && body.pin !== pin) {
      return NextResponse.json({ error: "Invalid PIN" }, { status: 401 });
    }
    if (!topicId) {
      return NextResponse.json({ error: "topicId is required" }, { status: 400 });
    }

    const isUpdate =
      body.action === "update" ||
      body.decision !== undefined ||
      body.decisionBy !== undefined ||
      (body.status && !body.orgId);

    if (isUpdate) {
      const decision = body.decision !== undefined ? String(body.decision) : undefined;
      const decisionBy = body.decisionBy !== undefined ? String(body.decisionBy) : undefined;
      const status = body.status ? (body.status as TopicStatus) : undefined;

      if (!isAppwriteConfigured()) {
        const topic = localUpdateTopic(topicId, { decision, decisionBy, status });
        return NextResponse.json({ source: "local", topic, action: "update" });
      }
      const topic = await updateTopicFields(topicId, { decision, decisionBy, status });
      return NextResponse.json({ source: "appwrite", topic, action: "update" });
    }

    const orgId = String(body.orgId || "").trim() as OrgId;
    if (!orgId) {
      return NextResponse.json(
        { error: "Provide orgId to move, or decision/decisionBy/status to update." },
        { status: 400 }
      );
    }

    if (!isAppwriteConfigured()) {
      const topic = localMoveTopic(topicId, orgId);
      return NextResponse.json({ source: "local", topic, action: "move" });
    }

    const topic = await moveTopic(topicId, orgId);
    return NextResponse.json({ source: "appwrite", topic, action: "move" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update issue";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
