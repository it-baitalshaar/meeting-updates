"use client";

import { useEffect, useRef, useState } from "react";

type Phase = "idle" | "recording" | "recorded" | "busy";

function pickMime(): string {
  const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"];
  for (const c of candidates) {
    if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(c)) return c;
  }
  return "";
}

function formatTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/**
 * Compact record → Whisper → Llama summarize control.
 * Fills the parent notes field via onFill — does not save to Appwrite itself.
 */
export function VoiceToNotes({
  onFill,
  disabled,
}: {
  onFill: (payload: { text: string; transcript: string; summary: string; fileId: string | null }) => void;
  disabled?: boolean;
}) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [status, setStatus] = useState("");

  const mediaRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const blobRef = useRef<Blob | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      stopTracks();
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function stopTracks() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }

  function clearTimer() {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }

  async function startRecording() {
    if (disabled) return;
    setError("");
    setStatus("");
    blobRef.current = null;
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mime = pickMime();
      const recorder = mime
        ? new MediaRecorder(stream, { mimeType: mime })
        : new MediaRecorder(stream);
      mediaRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const type = recorder.mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type });
        blobRef.current = blob;
        setAudioUrl(URL.createObjectURL(blob));
        stopTracks();
        setPhase("recorded");
        setStatus("Recording ready — transcribe & summarize");
      };

      recorder.start(250);
      setSeconds(0);
      setPhase("recording");
      setStatus("Recording…");
      timerRef.current = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    } catch {
      setError("Microphone permission denied or unavailable.");
      setPhase("idle");
    }
  }

  function stopRecording() {
    clearTimer();
    const rec = mediaRef.current;
    if (rec && rec.state !== "inactive") rec.stop();
    else {
      stopTracks();
      setPhase("recorded");
    }
  }

  function clearRecording() {
    clearTimer();
    stopTracks();
    if (mediaRef.current && mediaRef.current.state !== "inactive") {
      try {
        mediaRef.current.stop();
      } catch {
        /* ignore */
      }
    }
    mediaRef.current = null;
    chunksRef.current = [];
    blobRef.current = null;
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(null);
    setSeconds(0);
    setError("");
    setStatus("");
    setPhase("idle");
  }

  async function transcribeAndFill() {
    if (!blobRef.current) {
      setError("No recording to process.");
      return;
    }
    setError("");
    setPhase("busy");
    setStatus("Whisper transcribing + Llama summarizing…");
    try {
      const ext = blobRef.current.type.includes("mp4") ? "mp4" : "webm";
      const form = new FormData();
      form.append("file", blobRef.current, `update-${Date.now()}.${ext}`);

      const res = await fetch("/api/transcribe", { method: "POST", body: form });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Transcription failed");

      const transcript = String(json.text || "").trim();
      const summary = String(json.summary || "").trim();
      const fileId = (json.fileId as string | null) || null;

      if (!transcript && !summary) {
        throw new Error("Empty transcript and summary.");
      }

      let text = summary || transcript;
      if (fileId) text += `\n\n[Audio file: ${fileId}]`;

      onFill({ text, transcript, summary, fileId });
      setStatus(summary ? "Summary filled into notes — edit & save" : "Transcript filled into notes — edit & save");
      if (json.summaryError && !summary) {
        setError(`Transcript OK; summary failed: ${json.summaryError}`);
      }
      setPhase("recorded");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Transcription failed");
      setStatus("");
      setPhase("recorded");
    }
  }

  return (
    <div className="voice-inline">
      <div className="voice-inline-head">
        <strong>Record &amp; summarize</strong>
        <span className="voice-inline-timer">{formatTime(seconds)}</span>
      </div>
      <p className="voice-inline-hint">
        Record voice → Whisper transcript → Llama summary → fills Update notes (editable).
      </p>

      <div className="actions voice-inline-actions">
        {(phase === "idle" || phase === "recorded") && (
          <button
            className="btn btn-amber"
            type="button"
            disabled={disabled}
            onClick={startRecording}
          >
            {phase === "idle" ? "Start recording" : "Re-record"}
          </button>
        )}
        {phase === "recording" && (
          <button className="btn btn-primary" type="button" onClick={stopRecording}>
            Stop
          </button>
        )}
        {phase === "recorded" && (
          <button
            className="btn btn-primary"
            type="button"
            disabled={disabled}
            onClick={transcribeAndFill}
          >
            Transcribe &amp; fill notes
          </button>
        )}
        {phase === "busy" && (
          <button className="btn" type="button" disabled>
            Processing…
          </button>
        )}
        {(phase === "recorded" || phase === "busy") && (
          <button className="btn btn-ghost" type="button" disabled={phase === "busy"} onClick={clearRecording}>
            Clear
          </button>
        )}
      </div>

      {status && <div className="voice-inline-status">{status}</div>}
      {error && <div className="voice-error">{error}</div>}
      {audioUrl && <audio className="voice-audio" controls src={audioUrl} />}
    </div>
  );
}
