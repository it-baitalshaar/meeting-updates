import { NextRequest, NextResponse } from "next/server";
import { isAppwriteConfigured } from "@/lib/appwrite";
import { AuthError, canManageOrg, requireUser } from "@/lib/auth";
import {
  createMembershipInvite,
  listMemberships,
  resendMembershipInvite,
  updateMembership,
} from "@/lib/memberships";
import type { MembershipStatus, OrgId, OrgRole } from "@/lib/types";

export const dynamic = "force-dynamic";

function inviteUrl(req: NextRequest, token: string) {
  const origin = req.nextUrl.origin;
  return `${origin}/invite/${token}`;
}

export async function GET(req: NextRequest) {
  try {
    if (!isAppwriteConfigured()) {
      return NextResponse.json({ error: "Appwrite is not configured" }, { status: 503 });
    }
    const user = await requireUser();
    if (!user.canAccessAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const orgId = (req.nextUrl.searchParams.get("orgId") || "").trim() as OrgId;
    let memberships = orgId
      ? await listMemberships({ orgId })
      : await listMemberships();

    if (!user.isPlatformAdmin) {
      const allowed = new Set(user.managedOrgIds);
      memberships = memberships.filter((m) => allowed.has(m.orgId));
      if (orgId && !allowed.has(orgId)) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    const withLinks = memberships.map((m) => ({
      ...m,
      inviteLink: m.status === "pending" ? inviteUrl(req, m.inviteToken) : null,
    }));

    return NextResponse.json({ memberships: withLinks, user });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    const message = error instanceof Error ? error.message : "Failed to list members";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!isAppwriteConfigured()) {
      return NextResponse.json({ error: "Appwrite is not configured" }, { status: 503 });
    }
    const user = await requireUser();
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const orgId = String(body.orgId || "").trim() as OrgId;
    const role = (body.role === "org_admin" ? "org_admin" : "member") as OrgRole;
    const name = String(body.name || "").trim();

    if (!email || !orgId) {
      return NextResponse.json({ error: "email and orgId are required" }, { status: 400 });
    }
    if (!canManageOrg(user, orgId)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const membership = await createMembershipInvite({
      email,
      orgId,
      role,
      name,
      invitedByUserId: user.id,
    });

    return NextResponse.json({
      membership: {
        ...membership,
        inviteLink: inviteUrl(req, membership.inviteToken),
      },
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    const message = error instanceof Error ? error.message : "Failed to invite member";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    if (!isAppwriteConfigured()) {
      return NextResponse.json({ error: "Appwrite is not configured" }, { status: 503 });
    }
    const user = await requireUser();
    const body = await req.json();
    const id = String(body.id || "").trim();
    if (!id) {
      return NextResponse.json({ error: "id is required" }, { status: 400 });
    }

    const existingList = await listMemberships();
    const existing = existingList.find((m) => m.id === id);
    if (!existing) {
      return NextResponse.json({ error: "Membership not found" }, { status: 404 });
    }
    if (!canManageOrg(user, existing.orgId)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (body.action === "resend") {
      const membership = await resendMembershipInvite(id);
      return NextResponse.json({
        membership: {
          ...membership,
          inviteLink: inviteUrl(req, membership.inviteToken),
        },
      });
    }

    const patch: {
      role?: OrgRole;
      status?: MembershipStatus;
      name?: string;
    } = {};
    if (body.role === "org_admin" || body.role === "member") patch.role = body.role;
    if (body.status === "active" || body.status === "pending" || body.status === "disabled") {
      patch.status = body.status;
    }
    if (body.name !== undefined) patch.name = String(body.name);

    const membership = await updateMembership(id, patch);
    return NextResponse.json({
      membership: {
        ...membership,
        inviteLink:
          membership.status === "pending" ? inviteUrl(req, membership.inviteToken) : null,
      },
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    const message = error instanceof Error ? error.message : "Failed to update member";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
