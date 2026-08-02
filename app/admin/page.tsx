"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { AuthUser, Membership, Organization, OrgId, OrgRole } from "@/lib/types";

type MembershipRow = Membership & { inviteLink?: string | null };

export default function AdminPage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [members, setMembers] = useState<MembershipRow[]>([]);
  const [orgId, setOrgId] = useState<OrgId>("");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");
  const [busy, setBusy] = useState(false);

  const [orgForm, setOrgForm] = useState({ name: "", short: "", icon: "📁" });
  const [inviteForm, setInviteForm] = useState({
    email: "",
    name: "",
    role: "member" as OrgRole,
  });
  const [lastInviteLink, setLastInviteLink] = useState("");

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 2800);
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [orgsRes, membersRes] = await Promise.all([
        fetch("/api/admin/orgs", { cache: "no-store" }),
        fetch("/api/admin/members", { cache: "no-store" }),
      ]);
      const orgsJson = await orgsRes.json();
      const membersJson = await membersRes.json();
      if (!orgsRes.ok) throw new Error(orgsJson.error || "Failed to load orgs");
      if (!membersRes.ok) throw new Error(membersJson.error || "Failed to load members");
      setUser(orgsJson.user);
      setOrgs(orgsJson.organizations || []);
      setMembers(membersJson.memberships || []);
      setOrgId((prev) => {
        if (prev && (orgsJson.organizations || []).some((o: Organization) => o.id === prev)) {
          return prev;
        }
        return orgsJson.organizations?.[0]?.id || "";
      });
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Load failed");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filteredMembers = useMemo(
    () => (orgId ? members.filter((m) => m.orgId === orgId) : members),
    [members, orgId]
  );

  const currentOrg = orgs.find((o) => o.id === orgId);

  async function createOrg(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/admin/orgs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orgForm),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Create failed");
      setOrgForm({ name: "", short: "", icon: "📁" });
      showToast("Organization created");
      await load();
      if (json.organization?.id) setOrgId(json.organization.id);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Create failed");
    } finally {
      setBusy(false);
    }
  }

  async function inviteMember(e: FormEvent) {
    e.preventDefault();
    if (!orgId) {
      showToast("Select an organization first");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/admin/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orgId,
          email: inviteForm.email,
          name: inviteForm.name,
          role: inviteForm.role,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Invite failed");
      setInviteForm({ email: "", name: "", role: "member" });
      setLastInviteLink(json.membership?.inviteLink || "");
      showToast("Invite created — copy the link below");
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Invite failed");
    } finally {
      setBusy(false);
    }
  }

  async function patchMember(id: string, body: Record<string, unknown>) {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/members", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...body }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Update failed");
      if (json.membership?.inviteLink) setLastInviteLink(json.membership.inviteLink);
      showToast("Updated");
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Update failed");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  }

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      showToast("Invite link copied");
    } catch {
      showToast("Could not copy — select the link manually");
    }
  }

  if (loading && !user) {
    return <div className="auth-shell"><div className="auth-card">Loading admin…</div></div>;
  }

  if (user && !user.canAccessAdmin) {
    return (
      <div className="auth-shell">
        <div className="auth-card">
          <h1>Admin</h1>
          <p className="sub">You do not have admin access.</p>
          <Link className="btn" href="/">Back to meetings</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-shell">
      <header className="admin-top">
        <div>
          <p className="org-label">Administration</p>
          <h1>Organizations &amp; users</h1>
          <p className="sub">
            Signed in as <strong style={{ color: "var(--ink)" }}>{user?.name}</strong>
            {user?.isPlatformAdmin ? " · Platform admin" : " · Org admin"}
          </p>
        </div>
        <div className="actions">
          <Link className="btn" href="/">Meeting board</Link>
          <button className="btn btn-ghost" type="button" onClick={logout}>Logout</button>
        </div>
      </header>

      <div className="admin-grid">
        <section className="panel">
          <h3>Organizations</h3>
          <div className="admin-org-list">
            {orgs.map((o) => (
              <button
                key={o.id}
                type="button"
                className={`nav-btn ${orgId === o.id ? "active" : ""}`}
                onClick={() => setOrgId(o.id)}
              >
                <span className="nav-ico">{o.icon}</span>
                <span className="nav-meta">
                  <strong>{o.name}</strong>
                  <span>{o.id}</span>
                </span>
              </button>
            ))}
            {!orgs.length && <p>No organizations yet.</p>}
          </div>

          {user?.isPlatformAdmin && (
            <form className="admin-form" onSubmit={createOrg}>
              <h4>Create organization</h4>
              <label>
                Name
                <input
                  value={orgForm.name}
                  onChange={(e) => setOrgForm({ ...orgForm, name: e.target.value })}
                  required
                />
              </label>
              <label>
                Short description
                <input
                  value={orgForm.short}
                  onChange={(e) => setOrgForm({ ...orgForm, short: e.target.value })}
                />
              </label>
              <label>
                Icon
                <input
                  value={orgForm.icon}
                  onChange={(e) => setOrgForm({ ...orgForm, icon: e.target.value })}
                />
              </label>
              <button className="btn btn-primary" type="submit" disabled={busy}>
                Create organization
              </button>
            </form>
          )}
        </section>

        <section className="panel">
          <div className="topic-card-head">
            <h3>
              Members {currentOrg ? `· ${currentOrg.name}` : ""}
            </h3>
          </div>

          <form className="admin-form" onSubmit={inviteMember}>
            <h4>Invite user</h4>
            <label>
              Email
              <input
                type="email"
                value={inviteForm.email}
                onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                required
              />
            </label>
            <label>
              Name (optional)
              <input
                value={inviteForm.name}
                onChange={(e) => setInviteForm({ ...inviteForm, name: e.target.value })}
              />
            </label>
            <label>
              Role
              <select
                value={inviteForm.role}
                onChange={(e) =>
                  setInviteForm({ ...inviteForm, role: e.target.value as OrgRole })
                }
              >
                <option value="member">Member</option>
                <option value="org_admin">Org admin</option>
              </select>
            </label>
            <button className="btn btn-primary" type="submit" disabled={busy || !orgId}>
              Send invite
            </button>
          </form>

          {lastInviteLink && (
            <div className="invite-box">
              <strong>Invite link</strong>
              <p>Share this link so the user can verify email and set a password.</p>
              <code>{lastInviteLink}</code>
              <button className="btn" type="button" onClick={() => copy(lastInviteLink)}>
                Copy link
              </button>
            </div>
          )}

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMembers.map((m) => (
                  <tr key={m.id}>
                    <td>{m.email}</td>
                    <td>{m.name || "—"}</td>
                    <td>
                      <select
                        value={m.role}
                        disabled={busy}
                        onChange={(e) =>
                          patchMember(m.id, { role: e.target.value as OrgRole })
                        }
                      >
                        <option value="member">Member</option>
                        <option value="org_admin">Org admin</option>
                      </select>
                    </td>
                    <td>
                      <span className={`status-pill status-${m.status}`}>{m.status}</span>
                    </td>
                    <td className="admin-actions">
                      {m.status === "pending" && m.inviteLink && (
                        <button
                          className="btn btn-ghost"
                          type="button"
                          onClick={() => copy(m.inviteLink!)}
                        >
                          Copy link
                        </button>
                      )}
                      {m.status === "pending" && (
                        <button
                          className="btn btn-ghost"
                          type="button"
                          disabled={busy}
                          onClick={() => patchMember(m.id, { action: "resend" })}
                        >
                          New link
                        </button>
                      )}
                      {m.status !== "disabled" ? (
                        <button
                          className="btn btn-ghost"
                          type="button"
                          disabled={busy}
                          onClick={() => patchMember(m.id, { status: "disabled" })}
                        >
                          Disable
                        </button>
                      ) : (
                        <button
                          className="btn btn-ghost"
                          type="button"
                          disabled={busy}
                          onClick={() => patchMember(m.id, { status: "active" })}
                        >
                          Re-enable
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {!filteredMembers.length && (
                  <tr>
                    <td colSpan={5}>No members for this organization yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
