import { NextRequest, NextResponse } from "next/server";
import {
  createTopic,
  getTopicById,
  isAppwriteConfigured,
  listOrganizations,
  listTopics,
  listUpdates,
  moveTopic,
  updateTopicFields,
} from "@/lib/appwrite";
import { AuthError, canAccessOrg, requireUser } from "@/lib/auth";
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

function attributionOf(user: { name: string; id: string }) {
  return { name: user.name, userId: user.id };
}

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
        user: null,
      });
    }

    const user = await requireUser();
    const organizations = user.isPlatformAdmin
      ? await listOrganizations()
      : await listOrganizations(user.orgIds);

    const orgIds = organizations.map((o) => o.id);
    const topics = user.isPlatformAdmin
      ? await listTopics()
      : await listTopics(orgIds);
    const topicIds = topics.map((t) => t.id);
    const updates = user.isPlatformAdmin
      ? await listUpdates()
      : await listUpdates(topicIds);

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
      user,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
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

    if (!orgId || !title) {
      return NextResponse.json({ error: "orgId and title are required" }, { status: 400 });
    }

    if (!isAppwriteConfigured()) {
      const topic = localCreateTopic({ orgId, title, short, summary, icon, status });
      return NextResponse.json({ source: "local", topic });
    }

    const user = await requireUser();
    if (!canAccessOrg(user, orgId)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const topic = await createTopic({
      orgId,
      title,
      short,
      summary,
      icon,
      status,
      attribution: attributionOf(user),
    });
    return NextResponse.json({ source: "appwrite", topic });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    const message = error instanceof Error ? error.message : "Failed to create issue";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * PATCH:
 * - Move: { topicId, orgId }
 * - Edit decision/status: { topicId, decision?, status? }
 */
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const topicId = String(body.topicId || "").trim();

    if (!topicId) {
      return NextResponse.json({ error: "topicId is required" }, { status: 400 });
    }

    const isUpdate =
      body.action === "update" ||
      body.decision !== undefined ||
      body.decisionBy !== undefined ||
      (body.status && !body.orgId);

    if (!isAppwriteConfigured()) {
      if (isUpdate) {
        const decision = body.decision !== undefined ? String(body.decision) : undefined;
        const decisionBy = body.decisionBy !== undefined ? String(body.decisionBy) : undefined;
        const status = body.status ? (body.status as TopicStatus) : undefined;
        const topic = localUpdateTopic(topicId, { decision, decisionBy, status });
        return NextResponse.json({ source: "local", topic, action: "update" });
      }
      const orgId = String(body.orgId || "").trim() as OrgId;
      if (!orgId) {
        return NextResponse.json(
          { error: "Provide orgId to move, or decision/decisionBy/status to update." },
          { status: 400 }
        );
      }
      const topic = localMoveTopic(topicId, orgId);
      return NextResponse.json({ source: "local", topic, action: "move" });
    }

    const user = await requireUser();
    const existing = await getTopicById(topicId);
    if (!existing) {
      return NextResponse.json({ error: "Issue not found" }, { status: 404 });
    }
    if (!canAccessOrg(user, existing.orgId)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (isUpdate) {
      const decision = body.decision !== undefined ? String(body.decision) : undefined;
      const decisionBy = body.decisionBy !== undefined ? String(body.decisionBy) : undefined;
      const status = body.status ? (body.status as TopicStatus) : undefined;
      const topic = await updateTopicFields(topicId, {
        decision,
        decisionBy,
        status,
        attribution: attributionOf(user),
      });
      return NextResponse.json({ source: "appwrite", topic, action: "update" });
    }

    const orgId = String(body.orgId || "").trim() as OrgId;
    if (!orgId) {
      return NextResponse.json(
        { error: "Provide orgId to move, or decision/decisionBy/status to update." },
        { status: 400 }
      );
    }
    if (!canAccessOrg(user, orgId)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const topic = await moveTopic(topicId, orgId, attributionOf(user));
    return NextResponse.json({ source: "appwrite", topic, action: "move" });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    const message = error instanceof Error ? error.message : "Failed to update issue";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
