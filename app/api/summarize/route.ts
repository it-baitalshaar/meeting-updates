import { NextRequest, NextResponse } from "next/server";
import { CHAT_MODEL, DECISION_SUMMARY_PROMPT, groqSummarize } from "@/lib/groq";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: "GROQ_API_KEY is not configured on the server." },
      { status: 500 }
    );
  }

  try {
    const body = await req.json();
    const text = String(body.text || "").trim();
    const mode = String(body.mode || "notes"); // notes | decision

    if (!text || text.length < 8) {
      return NextResponse.json({ error: "Provide more text to summarize." }, { status: 400 });
    }

    const prompt = mode === "decision" ? DECISION_SUMMARY_PROMPT : undefined;
    const summary = await groqSummarize(apiKey, text, prompt);

    if (!summary) {
      return NextResponse.json({ error: "Summarization returned empty text." }, { status: 502 });
    }

    return NextResponse.json({
      summary,
      model: CHAT_MODEL,
      mode,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Summarization failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
