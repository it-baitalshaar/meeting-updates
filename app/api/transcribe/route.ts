import { NextRequest, NextResponse } from "next/server";
import { InputFile } from "node-appwrite/file";
import { ID, Permission, Role } from "node-appwrite";
import { getEnv, getStorage, isAppwriteConfigured } from "@/lib/appwrite";
import { CHAT_MODEL, groqSummarize } from "@/lib/groq";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const WHISPER_URL = "https://api.groq.com/openai/v1/audio/transcriptions";
const WHISPER_MODEL = "whisper-large-v3-turbo";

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
      summary = await groqSummarize(apiKey, text);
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
