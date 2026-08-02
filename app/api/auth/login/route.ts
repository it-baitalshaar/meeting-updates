import { NextRequest, NextResponse } from "next/server";
import { AuthError, loginWithEmailPassword } from "@/lib/auth";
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

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim();
    const password = String(body.password || "");
    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }
    const { user, sessionSecret } = await loginWithEmailPassword(email, password);
    return withSessionCookie({ user }, sessionSecret);
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    const message = error instanceof Error ? error.message : "Login failed";
    return NextResponse.json({ error: message }, { status: 401 });
  }
}
