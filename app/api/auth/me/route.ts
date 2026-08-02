import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { isAppwriteConfigured } from "@/lib/appwrite";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isAppwriteConfigured()) {
    return NextResponse.json({
      configured: false,
      user: null,
      authRequired: false,
    });
  }
  const user = await getCurrentUser();
  return NextResponse.json({
    configured: true,
    authRequired: true,
    user,
  });
}
