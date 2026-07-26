"use client";

import { useEffect, useRef, useState } from "react";
import type { Organization, Topic, TopicId } from "@/lib/types";

type Phase = "idle" | "recording" | "recorded" | "transcribing" | "ready" | "saving";
type SaveMode = "summary" | "transcript" | "both";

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

export function VoiceRecorder({
  orgs,
  topics,
  defaultOrgId,
  defaultTopicId,
  onClose,
  onSaved,
}: {
  orgs: Organization[];
  topics: Topic[];
  defaultOrgId?: string;
  defaultTopicId?: TopicId;
  onClose: () => void;
  onSaved: (topicId: TopicId) => void;
}) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [transcript, setTranscript] = useState("");
  const [summary, setSummary] = useState("");
  const [saveMode, setSaveMode] = useState<SaveMode>("summary");
  const [orgId, setOrgId] = useState(defaultOrgId || orgs[0]?.id || "");
  const [topicId, setTopicId] = useState(defaultTopicId || "");
  const [author, setAuthor] = useState("Aamir");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [fileId, setFileId] = useState<string | null>(null);

  const mediaRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const blobRef = useRef<Blob | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);

  const orgTopics = topics.filter((t) => t.orgId === orgId);
  const showSaveBar = phase === "ready" || phase === "saving" || Boolean(transcript);

  useEffect(() => {
    if (!topicId || !orgTopics.some((t) => t.id === topicId)) {
      setTopicId(orgTopics[0]?.id || "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orgId, topics]);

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
    setError("");
    setTranscript("");
    setSummary("");
    setFileId(null);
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
      };

      recorder.start(250);
      setSeconds(0);
      setPhase("recording");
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

  async function transcribe() {
    if (!blobRef.current) {
      setError("No recording to transcribe.");
      return;
    }
    setError("");
    setPhase("transcribing");
    try {
      const ext = blobRef.current.type.includes("mp4") ? "mp4" : "webm";
      const form = new FormData();
      form.append("file", blobRef.current, `meeting-${Date.now()}.${ext}`);

      const res = await fetch("/api/transcribe", { method: "POST", body: form });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Transcription failed");

      setTranscript(String(json.text || "").trim());
      setSummary(String(json.summary || "").trim());
      setFileId(json.fileId || null);
      if (json.summary) setSaveMode("summary");
      else setSaveMode("transcript");
      if (json.summaryError && !json.summary) {
        setError(`Transcript OK; summary failed: ${json.summaryError}`);
      }
      setPhase("ready");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Transcription failed");
      setPhase("recorded");
    }
  }

  function buildSaveText() {
    const t = transcript.trim();
    const s = summary.trim();
    if (saveMode === "summary") return s || t;
    if (saveMode === "transcript") return t;
    if (s && t) return `${s}\n\n---\nFull transcript:\n${t}`;
    return s || t;
  }

  async function saveUpdate() {
    if (!topicId) {
      setError("Select an issue to save into.");
      return;
    }
    const bodyText = buildSaveText();
    if (!bodyText) {
      setError("Nothing to save — add transcript or summary.");
      return;
    }
    setPhase("saving");
    setError("");
    try {
      let text = bodyText;
      if (fileId) text += `\n\n[Audio file: ${fileId}]`;

      const res = await fetch("/api/updates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topicId,
          date: new Date().toISOString().slice(0, 10),
          author: author.trim() || "Team",
          text,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Save failed");
      onSaved(topicId);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
      setPhase("ready");
    }
  }

  function resetAll() {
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
    setTranscript("");
    setSummary("");
    setFileId(null);
    setSeconds(0);
    setError("");
    setPhase("idle");
  }

  return (
    <div className="modal wide voice-modal">
      <div className="modal-head">
        <h3>Voice → transcript → summary</h3>
        <button className="btn btn-ghost" type="button" onClick={onClose}>
          Close
        </button>
      </div>

      <div className="voice-panel">
        <div className={`voice-meter ${phase === "recording" ? "live" : ""}`}>
          <div className="mic" aria-hidden>
            🎙
          </div>
          <div className="voice-timer">{formatTime(seconds)}</div>
          <div className="voice-phase">
            {phase === "idle" && "Ready to record"}
            {phase === "recording" && "Recording…"}
            {phase === "recorded" && "Recording ready"}
            {phase === "transcribing" && "Whisper + Llama summarizing…"}
            {phase === "ready" && "Edit notes, then save"}
            {phase === "saving" && "Saving update…"}
          </div>
        </div>

        <div className="actions" style={{ justifyContent: "center" }}>
          {(phase === "idle" || phase === "recorded" || phase === "ready") && (
            <button className="btn btn-primary" type="button" onClick={startRecording}>
              {phase === "idle" ? "Start recording" : "Re-record"}
            </button>
          )}
          {phase === "recording" && (
            <button className="btn btn-amber" type="button" onClick={stopRecording}>
              Stop
            </button>
          )}
          {phase === "recorded" && (
            <button className="btn btn-primary" type="button" onClick={transcribe}>
              Transcribe &amp; summarize
            </button>
          )}
          {(phase === "recorded" || phase === "ready") && (
            <button className="btn btn-ghost" type="button" onClick={resetAll}>
              Clear
            </button>
          )}
        </div>

        {audioUrl && <audio className="voice-audio" controls src={audioUrl} />}

        {error && <div className="voice-error">{error}</div>}

        {showSaveBar && (
          <div className="form-grid" style={{ marginTop: 14 }}>
            <div className="form-row">
              <label className="field">
                Organization
                <select value={orgId} onChange={(e) => setOrgId(e.target.value)}>
                  {orgs.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.icon} {o.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                Issue
                <select value={topicId} onChange={(e) => setTopicId(e.target.value)} required>
                  {orgTopics.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.icon} {t.title}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="field full">
              Author
              <input value={author} onChange={(e) => setAuthor(e.target.value)} />
            </label>
            <label className="field full">
              AI summary (editable) — llama-3.3-70b-versatile
              <textarea
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                rows={8}
                placeholder="Summary / decisions / next actions…"
              />
            </label>
            <label className="field full">
              Full transcript (editable) — whisper-large-v3-turbo
              <textarea
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                rows={5}
                placeholder="Raw transcript…"
              />
            </label>
            <label className="field full">
              Save as update
              <select value={saveMode} onChange={(e) => setSaveMode(e.target.value as SaveMode)}>
                <option value="summary">Summary only (recommended)</option>
                <option value="transcript">Transcript only</option>
                <option value="both">Summary + transcript</option>
              </select>
            </label>
          </div>
        )}
      </div>

      {showSaveBar && (
        <div className="modal-foot">
          {fileId && <span className="foot-note">Audio stored in Appwrite (file id: {fileId}).</span>}
          <button className="btn btn-ghost" type="button" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn btn-primary"
            type="button"
            disabled={phase === "saving" || !buildSaveText() || !topicId}
            onClick={saveUpdate}
          >
            {phase === "saving" ? "Saving…" : "Save as meeting update"}
          </button>
        </div>
      )}
    </div>
  );
}
