import { NextRequest, NextResponse } from "next/server";
import { AuthError, acceptInvite, getInvitePreview } from "@/lib/auth";
import { SESSION_COOKIE } from "@/lib/types";

export const dynamic = "force-dynamic";

function withSessionCookie(data: unknown, sessionSecret: string) {
  const res = NextResponse.json(data);
  res.cookies.set(SESSION_COOKIE, sessionSecret, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}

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
    const { user, sessionSecret } = await acceptInvite({ token, password, name });
    if (!sessionSecret) {
      return NextResponse.json({ error: "Could not create session" }, { status: 500 });
    }
    return withSessionCookie({ user }, sessionSecret);
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    const message = error instanceof Error ? error.message : "Could not accept invite";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
