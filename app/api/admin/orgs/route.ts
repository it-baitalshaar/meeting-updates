import { NextRequest, NextResponse } from "next/server";
import {
  createOrganization,
  isAppwriteConfigured,
  listOrganizations,
  updateOrganization,
} from "@/lib/appwrite";
import { AuthError, requireUser } from "@/lib/auth";
import type { OrgId } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    if (!isAppwriteConfigured()) {
      return NextResponse.json({ error: "Appwrite is not configured" }, { status: 503 });
    }
    const user = await requireUser();
    if (!user.canAccessAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const organizations = user.isPlatformAdmin
      ? await listOrganizations()
      : await listOrganizations(user.managedOrgIds);
    return NextResponse.json({ organizations, user });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    const message = error instanceof Error ? error.message : "Failed to list organizations";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!isAppwriteConfigured()) {
      return NextResponse.json({ error: "Appwrite is not configured" }, { status: 503 });
    }
    const user = await requireUser();
    if (!user.isPlatformAdmin) {
      return NextResponse.json({ error: "Only platform admins can create organizations" }, { status: 403 });
    }
    const body = await req.json();
    const organization = await createOrganization({
      name: String(body.name || ""),
      short: body.short ? String(body.short) : undefined,
      icon: body.icon ? String(body.icon) : undefined,
      orgId: body.orgId ? String(body.orgId) : undefined,
    });
    return NextResponse.json({ organization });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    const message = error instanceof Error ? error.message : "Failed to create organization";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    if (!isAppwriteConfigured()) {
      return NextResponse.json({ error: "Appwrite is not configured" }, { status: 503 });
    }
    const user = await requireUser();
    if (!user.isPlatformAdmin) {
      return NextResponse.json({ error: "Only platform admins can edit organizations" }, { status: 403 });
    }
    const body = await req.json();
    const orgId = String(body.orgId || "").trim() as OrgId;
    if (!orgId) {
      return NextResponse.json({ error: "orgId is required" }, { status: 400 });
    }
    const organization = await updateOrganization(orgId, {
      name: body.name !== undefined ? String(body.name) : undefined,
      short: body.short !== undefined ? String(body.short) : undefined,
      icon: body.icon !== undefined ? String(body.icon) : undefined,
    });
    return NextResponse.json({ organization });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    const message = error instanceof Error ? error.message : "Failed to update organization";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
