import { NextRequest, NextResponse } from "next/server";
import { InputFile } from "node-appwrite/file";
import { ID, Permission, Role } from "node-appwrite";
import { getEnv, getStorage, isAppwriteConfigured } from "@/lib/appwrite";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const WHISPER_URL = "https://api.groq.com/openai/v1/audio/transcriptions";
const CHAT_URL = "https://api.groq.com/openai/v1/chat/completions";
const WHISPER_MODEL = "whisper-large-v3-turbo";
const CHAT_MODEL = "llama-3.3-70b-versatile";

const SUMMARY_PROMPT = `You are an assistant that turns meeting transcripts into clear meeting-update notes.

From the transcript below, produce an editable meeting update with these sections (omit empty ones):
- Summary (2–4 sentences)
- Decisions
- Next actions (with owners if mentioned)
- Open issues

Use short bullet points. Keep names, amounts, and dates accurate. Do not invent facts.
Return plain text only (no markdown code fences).`;

async function summarizeTranscript(apiKey: string, transcript: string): Promise<string> {
  const userContent = `${SUMMARY_PROMPT}

---
TRANSCRIPT:
${transcript}`;

  const res = await fetch(CHAT_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: CHAT_MODEL, // llama-3.3-70b-versatile
      messages: [{ role: "user", content: userContent }],
      temperature: 1,
      max_completion_tokens: 2048,
      top_p: 1,
      stream: false, // non-stream for reliable save-to-update UX
    }),
  });

  const json = (await res.json().catch(() => ({}))) as {
    choices?: { message?: { content?: string } }[];
    error?: { message?: string };
  };

  if (!res.ok) {
    throw new Error(json.error?.message || `Summarization failed (${res.status})`);
  }

  return String(json.choices?.[0]?.message?.content || "").trim();
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: "GROQ_API_KEY is not configured on the server." },
      { status: 500 }
    );
  }

  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!file || !(file instanceof Blob)) {
      return NextResponse.json({ error: "Missing audio file field `file`." }, { status: 400 });
    }

    const filename =
      (typeof (file as File).name === "string" && (file as File).name) ||
      `recording-${Date.now()}.webm`;
    const mime = file.type || "audio/webm";
    const buffer = Buffer.from(await file.arrayBuffer());
    const bytes = new Uint8Array(buffer);

    if (buffer.length < 100) {
      return NextResponse.json({ error: "Audio file is empty or too short." }, { status: 400 });
    }

    const groqForm = new FormData();
    groqForm.append("file", new Blob([bytes], { type: mime }), filename);
    groqForm.append("model", WHISPER_MODEL);
    groqForm.append("temperature", "0");
    groqForm.append("response_format", "verbose_json");

    const groqRes = await fetch(WHISPER_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: groqForm,
    });

    const groqJson = (await groqRes.json().catch(() => ({}))) as {
      text?: string;
      error?: { message?: string };
      duration?: number;
      language?: string;
    };

    if (!groqRes.ok) {
      const msg = groqJson.error?.message || `Groq transcription failed (${groqRes.status})`;
      return NextResponse.json({ error: msg }, { status: 502 });
    }

    const text = String(groqJson.text || "").trim();
    if (!text) {
      return NextResponse.json({ error: "Transcription returned empty text." }, { status: 502 });
    }

    let summary = "";
    let summaryError: string | null = null;
    try {
      summary = await summarizeTranscript(apiKey, text);
    } catch (e) {
      summaryError = e instanceof Error ? e.message : "Summarization failed";
      summary = "";
    }

    let fileId: string | null = null;
    if (isAppwriteConfigured()) {
      try {
        const storage = getStorage();
        const { bucketId } = getEnv();
        const uploaded = await storage.createFile(
          bucketId,
          ID.unique(),
          InputFile.fromBuffer(bytes, filename),
          [Permission.read(Role.any())]
        );
        fileId = uploaded.$id;
      } catch {
        fileId = null;
      }
    }

    return NextResponse.json({
      text,
      summary,
      summaryError,
      whisperModel: WHISPER_MODEL,
      chatModel: CHAT_MODEL,
      duration: groqJson.duration ?? null,
      language: groqJson.language ?? null,
      fileId,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Transcription failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
