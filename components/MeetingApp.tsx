"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Badge } from "./Badge";
import { TopicDetails } from "./TopicDetails";
import type { MeetingMeta, MeetingUpdate, Topic, TopicId, TopicStatus } from "@/lib/types";
import { STATUS_LABELS } from "@/lib/types";

type ViewId = "overview" | TopicId;

type ApiPayload = {
  source: "local" | "appwrite";
  configured: boolean;
  meta: MeetingMeta;
  topics: Topic[];
  updates: MeetingUpdate[];
  error?: string;
};

const NAV: { id: ViewId; label: string; hint: string; icon: string }[] = [
  { id: "overview", label: "Overview", hint: "All tracks", icon: "⌂" },
  { id: "etisalat", label: "Etisalat", hint: "Migration plan", icon: "📡" },
  { id: "router", label: "Router", hint: "Decision done", icon: "🔀" },
  { id: "erp", label: "ERP", hint: "Odoo · ERPNext · Ours", icon: "📦" },
  { id: "server", label: "Server", hint: "Quotes on hold", icon: "🖥️" },
  { id: "firewall", label: "Tech Issues", hint: "Firewall / WhatsApp", icon: "🛡️" },
];

export function MeetingApp() {
  const [view, setView] = useState<ViewId>("overview");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState<ApiPayload | null>(null);
  const [toast, setToast] = useState("");
  const [updateOpen, setUpdateOpen] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);

  const [form, setForm] = useState({
    topicId: "etisalat" as TopicId,
    date: new Date().toISOString().slice(0, 10),
    author: "Aamir",
    text: "",
    status: "" as "" | TopicStatus,
    pin: "",
  });

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 2200);
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/topics", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load");
      setData(json);
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Load failed");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const topics = data?.topics || [];
  const updates = data?.updates || [];
  const meta = data?.meta;

  const counts = useMemo(() => {
    const c = { done: 0, progress: 0, review: 0, blocked: 0, hold: 0 };
    topics.forEach((t) => {
      c[t.status] = (c[t.status] || 0) + 1;
    });
    return c;
  }, [topics]);

  const topicMap = useMemo(() => {
    const m = new Map<TopicId, Topic>();
    topics.forEach((t) => m.set(t.id, t));
    return m;
  }, [topics]);

  const updatesFor = (id: TopicId) => updates.filter((u) => u.topicId === id);

  async function seed() {
    setSaving(true);
    try {
      const res = await fetch("/api/seed", { method: "POST" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Seed failed");
      showToast(json.message || "Seeded");
      await load();
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Seed failed");
    } finally {
      setSaving(false);
    }
  }

  async function submitUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!form.text.trim()) {
      showToast("Write an update first.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/updates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topicId: form.topicId,
          date: form.date,
          author: form.author,
          text: form.text,
          status: form.status || undefined,
          pin: form.pin || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Save failed");
      setUpdateOpen(false);
      setForm((f) => ({ ...f, text: "", status: "" }));
      showToast(`Saved to ${json.source}`);
      await load();
      if (view === "overview") setView(form.topicId);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  const titles: Record<ViewId, { title: string; sub: string }> = {
    overview: {
      title: "Meeting Overview",
      sub: "Al Saqiya Trading — technical tracks, decisions, and open issues.",
    },
    etisalat: {
      title: "Etisalat Migration",
      sub: "Cloud Talk plan, email license gap, and Year-1 savings.",
    },
    router: {
      title: "Router / Network",
      sub: "Vendor quotes compared — final in-house decision.",
    },
    erp: {
      title: "ERP Comparison & Build",
      sub: "Odoo vs ERPNext vs Our ERP — quotes and progress.",
    },
    server: {
      title: "Server Procurement",
      sub: "Quotes retained — decision after router.",
    },
    firewall: {
      title: "Technical Issues",
      sub: "Firewall / WhatsApp / email download blocks and workarounds.",
    },
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">AS</div>
          <h1>Meeting Updater</h1>
          <p>Al Saqiya Trading · Technical tracks</p>
        </div>

        <nav className="nav" aria-label="Topics">
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-btn ${view === item.id ? "active" : ""}`}
              onClick={() => setView(item.id)}
            >
              <span className="nav-ico">{item.icon}</span>
              <span className="nav-meta">
                <strong>{item.label}</strong>
                <span>{item.hint}</span>
              </span>
            </button>
          ))}
        </nav>

        <div className="storage-chip">
          <strong>Storage</strong>
          {data?.configured ? (
            <span className="ok">Appwrite connected ({data.source})</span>
          ) : (
            <span className="warn">Local mode — set Appwrite env for cloud sync</span>
          )}
          <div style={{ marginTop: 8, color: "var(--muted)" }}>
            Voice recording + transcript → Coming Soon
          </div>
        </div>
      </aside>

      <main className="main">
        <div className="topbar">
          <div>
            <h2>{titles[view].title}</h2>
            <p className="sub">{titles[view].sub}</p>
          </div>
          <div className="actions">
            <button
              className="btn btn-primary"
              type="button"
              onClick={() => {
                setForm((f) => ({
                  ...f,
                  topicId: view === "overview" ? "etisalat" : (view as TopicId),
                  date: new Date().toISOString().slice(0, 10),
                }));
                setUpdateOpen(true);
              }}
            >
              + Add Update
            </button>
            <button className="btn btn-amber" type="button" onClick={() => setVoiceOpen(true)}>
              Voice (Soon)
            </button>
            <button className="btn" type="button" disabled={saving} onClick={seed}>
              Seed data
            </button>
            <button className="btn btn-ghost" type="button" onClick={load}>
              Refresh
            </button>
          </div>
        </div>

        {loading && !data ? (
          <div className="loading">Loading meeting data…</div>
        ) : (
          <div className="view">
            {view === "overview" && (
              <>
                <div className="stat-row">
                  <div className="stat ok"><label>Decided</label><strong>{counts.done}</strong></div>
                  <div className="stat info"><label>In progress</label><strong>{counts.progress + counts.review}</strong></div>
                  <div className="stat open"><label>Blocked</label><strong>{counts.blocked}</strong></div>
                  <div className="stat warn"><label>On hold</label><strong>{counts.hold}</strong></div>
                </div>

                <div className="panel">
                  <h3>Meeting snapshot — {meta?.company || "Al Saqiya Trading"}</h3>
                  <p>
                    Last updated: <strong style={{ color: "var(--ink)" }}>{meta?.lastMeetingDate}</strong>
                    {meta?.attendees?.length ? ` · ${meta.attendees.join(", ")}` : null}
                  </p>
                  <p>
                    Five technical tracks from this cycle. Open a topic for cost sheets, decisions, and the update log.
                    Saves go to {data?.configured ? "Appwrite" : "local memory until Appwrite is configured"}.
                  </p>
                </div>

                <div className="topic-grid">
                  {topics.map((t) => {
                    const latest = updatesFor(t.id)[0];
                    return (
                      <button key={t.id} type="button" className="topic-card" onClick={() => setView(t.id)}>
                        <div className="topic-card-head">
                          <h3>{t.icon} {t.title}</h3>
                          <Badge status={t.status} label={t.statusLabel} />
                        </div>
                        <p>{t.summary}</p>
                        <div className="latest">
                          <strong>Latest: </strong>
                          {latest ? `${latest.text.slice(0, 140)}${latest.text.length > 140 ? "…" : ""}` : "No updates yet"}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {view !== "overview" && topicMap.get(view) && (
              <TopicDetails
                topicId={view}
                topic={topicMap.get(view)}
                updates={updatesFor(view)}
                onOpenImage={(src, alt) => setLightbox({ src, alt })}
              />
            )}
          </div>
        )}
      </main>

      {updateOpen && (
        <div className="modal-backdrop open" onClick={(e) => e.target === e.currentTarget && setUpdateOpen(false)}>
          <div className="modal">
            <div className="modal-head">
              <h3>Add meeting update</h3>
              <button className="btn btn-ghost" type="button" onClick={() => setUpdateOpen(false)}>Close</button>
            </div>
            <form className="form-grid" onSubmit={submitUpdate}>
              <div className="form-row">
                <label className="field">
                  Topic
                  <select
                    value={form.topicId}
                    onChange={(e) => setForm({ ...form, topicId: e.target.value as TopicId })}
                  >
                    {topics.map((t) => (
                      <option key={t.id} value={t.id}>{t.icon} {t.title}</option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  Date
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    required
                  />
                </label>
              </div>
              <div className="form-row">
                <label className="field">
                  Author
                  <input
                    value={form.author}
                    onChange={(e) => setForm({ ...form, author: e.target.value })}
                  />
                </label>
                <label className="field">
                  Change status
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as "" | TopicStatus })}
                  >
                    <option value="">Keep current</option>
                    {(Object.keys(STATUS_LABELS) as TopicStatus[]).map((s) => (
                      <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="field full">
                Update notes
                <textarea
                  value={form.text}
                  onChange={(e) => setForm({ ...form, text: e.target.value })}
                  placeholder="What was discussed / decided / next step…"
                  required
                />
              </label>
              <label className="field full">
                Team PIN (optional — only if set on server)
                <input
                  type="password"
                  value={form.pin}
                  onChange={(e) => setForm({ ...form, pin: e.target.value })}
                  placeholder="Leave blank if not configured"
                />
              </label>
              <div className="actions">
                <button className="btn btn-primary" type="submit" disabled={saving}>
                  {saving ? "Saving…" : "Save update"}
                </button>
                <button className="btn btn-ghost" type="button" onClick={() => setUpdateOpen(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {voiceOpen && (
        <div className="modal-backdrop open" onClick={(e) => e.target === e.currentTarget && setVoiceOpen(false)}>
          <div className="modal">
            <div className="modal-head">
              <h3>Voice recording</h3>
              <button className="btn btn-ghost" type="button" onClick={() => setVoiceOpen(false)}>Close</button>
            </div>
            <div className="coming-soon">
              <div className="mic" aria-hidden>🎙</div>
              <h4>Coming Soon</h4>
              <p style={{ color: "var(--muted)", margin: 0 }}>
                Record the meeting, store audio in Appwrite Storage, generate a transcript, and file updates into each topic.
              </p>
              <ul>
                <li>In-browser recording with save-to-file</li>
                <li>Upload to Appwrite bucket <code>meeting_files</code></li>
                <li>Speech-to-text transcript</li>
                <li>Map bullets into Etisalat / Router / ERP / Server / Issues</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {lightbox && (
        <div className="modal-backdrop open" onClick={(e) => e.target === e.currentTarget && setLightbox(null)}>
          <div className="modal wide">
            <div className="modal-head">
              <h3>{lightbox.alt}</h3>
              <button className="btn btn-ghost" type="button" onClick={() => setLightbox(null)}>Close</button>
            </div>
            <img className="lightbox-img" src={lightbox.src} alt={lightbox.alt} />
          </div>
        </div>
      )}

      <div className={`toast ${toast ? "show" : ""}`} role="status">{toast}</div>
    </div>
  );
}
