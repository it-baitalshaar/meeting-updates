import { NextRequest, NextResponse } from "next/server";
import { AuthError, acceptInvite, getInvitePreview } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token") || "";
  if (!token) {
    return NextResponse.json({ error: "token is required" }, { status: 400 });
  }
  const invite = await getInvitePreview(token);
  if (!invite) {
    return NextResponse.json({ error: "Invalid or expired invite" }, { status: 404 });
  }
  return NextResponse.json({ invite });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const token = String(body.token || "").trim();
    const password = String(body.password || "");
    const name = String(body.name || "").trim();
    if (!token || !password) {
      return NextResponse.json({ error: "token and password are required" }, { status: 400 });
    }
    const user = await acceptInvite({ token, password, name });
    return NextResponse.json({ user });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    const message = error instanceof Error ? error.message : "Could not accept invite";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
