"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Badge } from "./Badge";
import { TopicDetails } from "./TopicDetails";
import { VoiceRecorder } from "./VoiceRecorder";
import { VoiceToNotes } from "./VoiceToNotes";
import type {
  AuthUser,
  MeetingMeta,
  MeetingUpdate,
  Organization,
  OrgId,
  Topic,
  TopicId,
  TopicStatus,
} from "@/lib/types";
import { STATUS_LABELS } from "@/lib/types";

type ApiPayload = {
  source: "local" | "appwrite";
  configured: boolean;
  meta: MeetingMeta;
  organizations: Organization[];
  topics: Topic[];
  updates: MeetingUpdate[];
  user?: AuthUser | null;
};

type NavMode = "org-list" | "issue";

export function MeetingApp() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState<ApiPayload | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [toast, setToast] = useState("");
  const [orgId, setOrgId] = useState<OrgId>("al-saqiya");
  const [mode, setMode] = useState<NavMode>("org-list");
  const [issueId, setIssueId] = useState<TopicId | null>(null);

  const [updateOpen, setUpdateOpen] = useState(false);
  const [issueOpen, setIssueOpen] = useState(false);
  const [moveOpen, setMoveOpen] = useState(false);
  const [decisionOpen, setDecisionOpen] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);

  const [updateForm, setUpdateForm] = useState({
    topicId: "" as TopicId,
    date: new Date().toISOString().slice(0, 10),
    text: "",
    status: "" as "" | TopicStatus,
  });

  const [issueForm, setIssueForm] = useState({
    orgId: "al-saqiya" as OrgId,
    title: "",
    short: "",
    summary: "",
    icon: "📝",
    status: "progress" as TopicStatus,
  });

  const [moveForm, setMoveForm] = useState({
    topicId: "" as TopicId,
    orgId: "" as OrgId,
  });

  const [decisionForm, setDecisionForm] = useState({
    topicId: "" as TopicId,
    decision: "",
    decisionBy: "",
    status: "progress" as TopicStatus,
  });
  const [aiBusy, setAiBusy] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 2400);
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/topics", { cache: "no-store" });
      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load");
      setData(json);
      if (json.user) setUser(json.user);
      if (json.organizations?.length && !json.organizations.some((o: Organization) => o.id === orgId)) {
        setOrgId(json.organizations[0].id);
      }
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Load failed");
    } finally {
      setLoading(false);
    }
  }, [orgId]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const orgs = data?.organizations || [];
  const topics = data?.topics || [];
  const updates = data?.updates || [];
  const currentOrg = orgs.find((o) => o.id === orgId) || orgs[0];

  const orgTopics = useMemo(
    () => topics.filter((t) => t.orgId === orgId).sort((a, b) => a.sortOrder - b.sortOrder),
    [topics, orgId]
  );

  const counts = useMemo(() => {
    const c = { done: 0, progress: 0, review: 0, blocked: 0, hold: 0 };
    orgTopics.forEach((t) => {
      c[t.status] = (c[t.status] || 0) + 1;
    });
    return c;
  }, [orgTopics]);

  const activeIssue = issueId ? topics.find((t) => t.id === issueId) : undefined;
  const updatesFor = (id: TopicId) => updates.filter((u) => u.topicId === id);

  function selectOrg(id: OrgId) {
    setOrgId(id);
    setMode("org-list");
    setIssueId(null);
  }

  function openIssue(id: TopicId) {
    setIssueId(id);
    setMode("issue");
  }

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

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  }

  async function submitUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!updateForm.text.trim()) {
      showToast("Write an update first.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/updates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topicId: updateForm.topicId,
          date: updateForm.date,
          text: updateForm.text,
          status: updateForm.status || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Save failed");
      setUpdateOpen(false);
      setUpdateForm((f) => ({ ...f, text: "", status: "" }));
      showToast(`Update saved (${json.source})`);
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function submitIssue(e: React.FormEvent) {
    e.preventDefault();
    if (!issueForm.title.trim()) {
      showToast("Title is required.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/topics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orgId: issueForm.orgId,
          title: issueForm.title,
          short: issueForm.short || issueForm.title,
          summary: issueForm.summary || issueForm.short || issueForm.title,
          icon: issueForm.icon || "📝",
          status: issueForm.status,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Create failed");
      setIssueOpen(false);
      setIssueForm((f) => ({ ...f, title: "", short: "", summary: "" }));
      showToast(`Issue created (${json.source})`);
      await load();
      if (json.topic?.orgId) setOrgId(json.topic.orgId);
      if (json.topic?.id) openIssue(json.topic.id);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Create failed");
    } finally {
      setSaving(false);
    }
  }

  async function submitMove(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/topics", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topicId: moveForm.topicId,
          orgId: moveForm.orgId,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Move failed");
      setMoveOpen(false);
      showToast(`Moved to ${moveForm.orgId}`);
      await load();
      if (json.topic?.orgId) {
        setOrgId(json.topic.orgId);
        openIssue(json.topic.id);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Move failed");
    } finally {
      setSaving(false);
    }
  }

  async function submitDecision(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/topics", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update",
          topicId: decisionForm.topicId,
          decision: decisionForm.decision,
          decisionBy: decisionForm.decisionBy,
          status: decisionForm.status,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Save failed");
      setDecisionOpen(false);
      showToast("Decision saved");
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  function openDecisionEditor(topic: Topic) {
    setDecisionForm({
      topicId: topic.id,
      decision: topic.decision || "",
      decisionBy: topic.decisionBy || user?.name || "",
      status: topic.status,
    });
    setDecisionOpen(true);
  }

  async function summarizeDecisionText() {
    const text = decisionForm.decision.trim();
    if (text.length < 8) {
      showToast("Add more decision text first.");
      return;
    }
    setAiBusy(true);
    try {
      const res = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, mode: "decision" }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Summarize failed");
      setDecisionForm((f) => ({ ...f, decision: String(json.summary || "").trim() }));
      showToast("AI summary applied — review before saving");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Summarize failed");
    } finally {
      setAiBusy(false);
    }
  }

  async function summarizeLatestUpdates(topic: Topic) {
    const notes = updatesFor(topic.id)
      .slice(0, 8)
      .map((u) => `- ${u.date} (${u.author}): ${u.text}`)
      .join("\n");
    const source = [topic.summary, notes, topic.decision].filter(Boolean).join("\n\n");
    if (source.trim().length < 8) {
      showToast("Not enough notes to summarize.");
      return;
    }
    setAiBusy(true);
    try {
      const res = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: source, mode: "decision" }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Summarize failed");
      openDecisionEditor({
        ...topic,
        decision: String(json.summary || "").trim() || topic.decision,
      });
      showToast("AI draft ready — edit and save");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Summarize failed");
    } finally {
      setAiBusy(false);
    }
  }

  const title =
    mode === "issue" && activeIssue
      ? activeIssue.title
      : currentOrg?.name || "Meeting Updater";
  const subtitle =
    mode === "issue" && activeIssue
      ? `${currentOrg?.name || ""} · ${activeIssue.short}`
      : currentOrg?.short || "Select an organization and manage issues.";

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">MU</div>
          <h1>Meeting Updater</h1>
          <p>Organizations · Issues · Updates</p>
        </div>

        <div className="org-section">
          <div className="org-label">Organizations</div>
          <nav className="nav" aria-label="Organizations">
            {orgs.map((org) => {
              const count = topics.filter((t) => t.orgId === org.id).length;
              return (
                <button
                  key={org.id}
                  type="button"
                  className={`nav-btn ${orgId === org.id ? "active" : ""}`}
                  onClick={() => selectOrg(org.id)}
                >
                  <span className="nav-ico">{org.icon}</span>
                  <span className="nav-meta">
                    <strong>{org.name}</strong>
                    <span>{count} issue{count === 1 ? "" : "s"}</span>
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {currentOrg && (
          <div className="org-section">
            <div className="org-label">Issues in {currentOrg.name}</div>
            <nav className="nav issue-nav" aria-label="Issues">
              <button
                type="button"
                className={`nav-btn ${mode === "org-list" ? "active" : ""}`}
                onClick={() => {
                  setMode("org-list");
                  setIssueId(null);
                }}
              >
                <span className="nav-ico">⌂</span>
                <span className="nav-meta">
                  <strong>All issues</strong>
                  <span>Overview</span>
                </span>
              </button>
              {orgTopics.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`nav-btn ${mode === "issue" && issueId === t.id ? "active" : ""}`}
                  onClick={() => openIssue(t.id)}
                >
                  <span className="nav-ico">{t.icon}</span>
                  <span className="nav-meta">
                    <strong>{t.title}</strong>
                    <span>{t.statusLabel}</span>
                  </span>
                </button>
              ))}
            </nav>
          </div>
        )}

        <div className="storage-chip">
          <strong>Storage</strong>
          {data?.configured ? (
            <span className="ok">Appwrite connected ({data.source})</span>
          ) : (
            <span className="warn">Local mode — configure Appwrite for cloud sync</span>
          )}
          <div style={{ marginTop: 8, color: "var(--muted)" }}>
            Voice → Whisper transcript → save as update
          </div>
        </div>

        {user && (
          <div className="user-chip">
            <strong>{user.name}</strong>
            <span>{user.email}</span>
            <div className="actions" style={{ marginTop: 8 }}>
              {user.canAccessAdmin && (
                <a className="btn btn-ghost" href="/admin">Admin</a>
              )}
              <button className="btn btn-ghost" type="button" onClick={logout}>
                Logout
              </button>
            </div>
          </div>
        )}
      </aside>

      <main className="main">
        <div className="topbar">
          <div>
            {mode === "issue" && (
              <button
                type="button"
                className="btn btn-ghost crumb"
                onClick={() => {
                  setMode("org-list");
                  setIssueId(null);
                }}
              >
                ← {currentOrg?.name || "Organization"}
              </button>
            )}
            <h2>{title}</h2>
            <p className="sub">{subtitle}</p>
          </div>
          <div className="actions">
            <button
              className="btn btn-primary"
              type="button"
              onClick={() => {
                setIssueForm((f) => ({ ...f, orgId }));
                setIssueOpen(true);
              }}
            >
              + Add issue
            </button>
            <button
              className="btn"
              type="button"
              onClick={() => {
                const tid = issueId || orgTopics[0]?.id || "";
                setUpdateForm((f) => ({
                  ...f,
                  topicId: tid,
                  date: new Date().toISOString().slice(0, 10),
                }));
                setUpdateOpen(true);
              }}
              disabled={!orgTopics.length}
            >
              + Add update
            </button>
            <button
              className="btn"
              type="button"
              disabled={!orgTopics.length}
              onClick={() => {
                setMoveForm({
                  topicId: issueId || orgTopics[0]?.id || "",
                  orgId: orgs.find((o) => o.id !== orgId)?.id || orgId,
                });
                setMoveOpen(true);
              }}
            >
              Move to…
            </button>
            <button className="btn btn-amber" type="button" onClick={() => setVoiceOpen(true)}>
              Voice
            </button>
            {user?.isPlatformAdmin && (
              <button className="btn btn-ghost" type="button" disabled={saving} onClick={seed}>
                Seed / migrate
              </button>
            )}
            <button className="btn btn-ghost" type="button" onClick={load}>
              Refresh
            </button>
          </div>
        </div>

        {loading && !data ? (
          <div className="loading">Loading…</div>
        ) : mode === "org-list" ? (
          <div className="view">
            <div className="stat-row">
              <div className="stat ok"><label>Decided</label><strong>{counts.done}</strong></div>
              <div className="stat info"><label>In progress</label><strong>{counts.progress + counts.review}</strong></div>
              <div className="stat open"><label>Blocked</label><strong>{counts.blocked}</strong></div>
              <div className="stat warn"><label>On hold</label><strong>{counts.hold}</strong></div>
            </div>

            <div className="panel">
              <h3>{currentOrg?.icon} {currentOrg?.name}</h3>
              <p>
                {orgTopics.length} issue{orgTopics.length === 1 ? "" : "s"} in this organization.
                Use <strong style={{ color: "var(--ink)" }}>Add issue</strong> for new items
                (e.g. device upgrades), or <strong style={{ color: "var(--ink)" }}>Move to…</strong> to
                reassign an issue to another org.
              </p>
            </div>

            <div className="topic-grid">
              {orgTopics.map((t) => {
                const latest = updatesFor(t.id)[0];
                return (
                  <button key={t.id} type="button" className="topic-card" onClick={() => openIssue(t.id)}>
                    <div className="topic-card-head">
                      <h3>{t.icon} {t.title}</h3>
                      <Badge status={t.status} label={t.statusLabel} />
                    </div>
                    <p>{t.summary}</p>
                    <div className="latest">
                      <strong>Latest: </strong>
                      {latest
                        ? `${latest.text.slice(0, 140)}${latest.text.length > 140 ? "…" : ""}`
                        : "No updates yet"}
                    </div>
                  </button>
                );
              })}
            </div>

            {!orgTopics.length && (
              <div className="panel">
                <p>No issues yet. Click <strong>+ Add issue</strong> or <strong>Seed / migrate</strong>.</p>
              </div>
            )}
          </div>
        ) : activeIssue ? (
          <div className="view">
            <div className="panel actions-inline">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => openDecisionEditor(activeIssue)}
              >
                Edit decision
              </button>
              <button
                type="button"
                className="btn btn-amber"
                disabled={aiBusy}
                onClick={() => summarizeLatestUpdates(activeIssue)}
              >
                {aiBusy ? "Summarizing…" : "Summarize with AI"}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setMoveForm({
                    topicId: activeIssue.id,
                    orgId: orgs.find((o) => o.id !== activeIssue.orgId)?.id || activeIssue.orgId,
                  });
                  setMoveOpen(true);
                }}
              >
                Move to another organization…
              </button>
            </div>

            <div className="panel decision-panel">
              <div className="topic-card-head">
                <h3>Decision</h3>
                <Badge status={activeIssue.status} label={activeIssue.statusLabel} />
              </div>
              {activeIssue.decision?.trim() ? (
                <p style={{ color: "var(--ink)", whiteSpace: "pre-wrap" }}>{activeIssue.decision}</p>
              ) : (
                <p>No decision recorded yet. Click <strong style={{ color: "var(--ink)" }}>Edit decision</strong> to add one.</p>
              )}
              <div className="kv-grid" style={{ marginTop: 12 }}>
                <div className="kv">
                  <span>Decided by</span>
                  <strong>{activeIssue.decisionBy?.trim() || "—"}</strong>
                </div>
              </div>
              {activeIssue.updatedBy?.trim() && (
                <p className="edited-by">
                  Edited by {activeIssue.updatedBy}
                  {activeIssue.updatedAt
                    ? ` · ${new Date(activeIssue.updatedAt).toLocaleString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}`
                    : ""}
                </p>
              )}
            </div>

            <TopicDetails
              topicId={activeIssue.id}
              topic={activeIssue}
              updates={updatesFor(activeIssue.id)}
            />
          </div>
        ) : (
          <div className="panel"><p>Select an issue.</p></div>
        )}
      </main>

      {issueOpen && (
        <div className="modal-backdrop open" onClick={(e) => e.target === e.currentTarget && setIssueOpen(false)}>
          <div className="modal">
            <div className="modal-head">
              <h3>Add new issue</h3>
              <button className="btn btn-ghost" type="button" onClick={() => setIssueOpen(false)}>Close</button>
            </div>
            <form className="form-grid" onSubmit={submitIssue}>
              <label className="field full">
                Organization
                <select
                  value={issueForm.orgId}
                  onChange={(e) => setIssueForm({ ...issueForm, orgId: e.target.value })}
                >
                  {orgs.map((o) => (
                    <option key={o.id} value={o.id}>{o.icon} {o.name}</option>
                  ))}
                </select>
              </label>
              <label className="field full">
                Title
                <input
                  value={issueForm.title}
                  onChange={(e) => setIssueForm({ ...issueForm, title: e.target.value })}
                  placeholder="e.g. Device upgrades for new hire"
                  required
                />
              </label>
              <div className="form-row">
                <label className="field">
                  Short label
                  <input
                    value={issueForm.short}
                    onChange={(e) => setIssueForm({ ...issueForm, short: e.target.value })}
                    placeholder="One-line hint"
                  />
                </label>
                <label className="field">
                  Icon
                  <input
                    value={issueForm.icon}
                    onChange={(e) => setIssueForm({ ...issueForm, icon: e.target.value })}
                    placeholder="📝"
                  />
                </label>
              </div>
              <label className="field full">
                Summary
                <textarea
                  value={issueForm.summary}
                  onChange={(e) => setIssueForm({ ...issueForm, summary: e.target.value })}
                  placeholder="Background / what needs to happen…"
                />
              </label>
              <label className="field full">
                Status
                <select
                  value={issueForm.status}
                  onChange={(e) => setIssueForm({ ...issueForm, status: e.target.value as TopicStatus })}
                >
                  {(Object.keys(STATUS_LABELS) as TopicStatus[]).map((s) => (
                    <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                  ))}
                </select>
              </label>
              <div className="actions">
                <button className="btn btn-primary" type="submit" disabled={saving}>
                  {saving ? "Saving…" : "Create issue"}
                </button>
                <button className="btn btn-ghost" type="button" onClick={() => setIssueOpen(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {moveOpen && (
        <div className="modal-backdrop open" onClick={(e) => e.target === e.currentTarget && setMoveOpen(false)}>
          <div className="modal">
            <div className="modal-head">
              <h3>Move issue</h3>
              <button className="btn btn-ghost" type="button" onClick={() => setMoveOpen(false)}>Close</button>
            </div>
            <form className="form-grid" onSubmit={submitMove}>
              <label className="field full">
                Issue
                <select
                  value={moveForm.topicId}
                  onChange={(e) => setMoveForm({ ...moveForm, topicId: e.target.value })}
                >
                  {topics.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.icon} {t.title} ({t.orgId})
                    </option>
                  ))}
                </select>
              </label>
              <label className="field full">
                Move to organization
                <select
                  value={moveForm.orgId}
                  onChange={(e) => setMoveForm({ ...moveForm, orgId: e.target.value })}
                >
                  {orgs.map((o) => (
                    <option key={o.id} value={o.id}>{o.icon} {o.name}</option>
                  ))}
                </select>
              </label>
              <div className="actions">
                <button className="btn btn-primary" type="submit" disabled={saving}>
                  {saving ? "Moving…" : "Move issue"}
                </button>
                <button className="btn btn-ghost" type="button" onClick={() => setMoveOpen(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {decisionOpen && (
        <div className="modal-backdrop open" onClick={(e) => e.target === e.currentTarget && setDecisionOpen(false)}>
          <div className="modal">
            <div className="modal-head">
              <h3>Edit decision</h3>
              <button className="btn btn-ghost" type="button" onClick={() => setDecisionOpen(false)}>Close</button>
            </div>
            <form className="form-grid" onSubmit={submitDecision}>
              <label className="field full">
                Decision / outcome
                <textarea
                  value={decisionForm.decision}
                  onChange={(e) => setDecisionForm({ ...decisionForm, decision: e.target.value })}
                  placeholder="What was decided? Who owns next steps?"
                  rows={6}
                />
              </label>
              <div className="actions">
                <button
                  className="btn btn-amber"
                  type="button"
                  disabled={aiBusy}
                  onClick={summarizeDecisionText}
                >
                  {aiBusy ? "Summarizing…" : "Summarize with AI"}
                </button>
              </div>
              <label className="field full">
                Decided by
                <input
                  value={decisionForm.decisionBy}
                  onChange={(e) => setDecisionForm({ ...decisionForm, decisionBy: e.target.value })}
                  placeholder="e.g. Aamir (IT) / Mr. Abdulla"
                />
              </label>
              <label className="field full">
                Status
                <select
                  value={decisionForm.status}
                  onChange={(e) =>
                    setDecisionForm({ ...decisionForm, status: e.target.value as TopicStatus })
                  }
                >
                  {(Object.keys(STATUS_LABELS) as TopicStatus[]).map((s) => (
                    <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                  ))}
                </select>
              </label>
              <div className="actions">
                <button className="btn btn-primary" type="submit" disabled={saving}>
                  {saving ? "Saving…" : "Save decision"}
                </button>
                <button className="btn btn-ghost" type="button" onClick={() => setDecisionOpen(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {updateOpen && (
        <div className="modal-backdrop open" onClick={(e) => e.target === e.currentTarget && setUpdateOpen(false)}>
          <div className="modal">
            <div className="modal-head">
              <h3>Add meeting update</h3>
              <button className="btn btn-ghost" type="button" onClick={() => setUpdateOpen(false)}>Close</button>
            </div>
            <form
              className="form-grid"
              id="add-update-form"
              onSubmit={submitUpdate}
            >
              <div className="form-row">
                <label className="field">
                  Issue
                  <select
                    value={updateForm.topicId}
                    onChange={(e) => setUpdateForm({ ...updateForm, topicId: e.target.value })}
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
                    value={updateForm.date}
                    onChange={(e) => setUpdateForm({ ...updateForm, date: e.target.value })}
                    required
                  />
                </label>
              </div>
              <label className="field full">
                Change status
                <select
                  value={updateForm.status}
                  onChange={(e) => setUpdateForm({ ...updateForm, status: e.target.value as "" | TopicStatus })}
                >
                  <option value="">Keep current</option>
                  {(Object.keys(STATUS_LABELS) as TopicStatus[]).map((s) => (
                    <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                  ))}
                </select>
              </label>
              {user && (
                <p className="sub" style={{ margin: 0 }}>
                  Will be saved as <strong style={{ color: "var(--ink)" }}>{user.name}</strong>
                </p>
              )}

              <VoiceToNotes
                disabled={saving || aiBusy}
                onFill={({ text }) => {
                  setUpdateForm((f) => ({ ...f, text }));
                  showToast("Voice summary filled into notes");
                }}
              />

              <label className="field full">
                Update notes
                <textarea
                  value={updateForm.text}
                  onChange={(e) => setUpdateForm({ ...updateForm, text: e.target.value })}
                  placeholder="What was discussed / decided / next step… (or record voice above)"
                  required
                  rows={8}
                />
              </label>
              <div className="actions">
                <button
                  className="btn btn-amber"
                  type="button"
                  disabled={aiBusy || updateForm.text.trim().length < 8}
                  onClick={async () => {
                    setAiBusy(true);
                    try {
                      const res = await fetch("/api/summarize", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ text: updateForm.text, mode: "notes" }),
                      });
                      const json = await res.json();
                      if (!res.ok) throw new Error(json.error || "Summarize failed");
                      setUpdateForm((f) => ({ ...f, text: String(json.summary || "").trim() }));
                      showToast("AI summary applied to notes");
                    } catch (err) {
                      showToast(err instanceof Error ? err.message : "Summarize failed");
                    } finally {
                      setAiBusy(false);
                    }
                  }}
                >
                  {aiBusy ? "Summarizing…" : "Summarize notes with AI"}
                </button>
              </div>
            </form>
            <div className="modal-foot">
              <button className="btn btn-ghost" type="button" onClick={() => setUpdateOpen(false)}>
                Cancel
              </button>
              <button
                className="btn btn-primary"
                type="submit"
                form="add-update-form"
                disabled={saving}
              >
                {saving ? "Saving…" : "Save update"}
              </button>
            </div>
          </div>
        </div>
      )}

      {voiceOpen && (
        <div className="modal-backdrop open" onClick={(e) => e.target === e.currentTarget && setVoiceOpen(false)}>
          <VoiceRecorder
            orgs={orgs}
            topics={topics}
            defaultOrgId={orgId}
            defaultTopicId={issueId || orgTopics[0]?.id}
            onClose={() => setVoiceOpen(false)}
            onSaved={async (tid) => {
              showToast("Voice update saved");
              await load();
              setOrgId(topics.find((t) => t.id === tid)?.orgId || orgId);
              openIssue(tid);
            }}
          />
        </div>
      )}

      <div className={`toast ${toast ? "show" : ""}`} role="status">{toast}</div>
    </div>
  );
}
