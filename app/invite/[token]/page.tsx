"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

type InvitePreview = {
  email: string;
  orgId: string;
  role: string;
  name: string;
  status: string;
};

export default function AcceptInvitePage() {
  const params = useParams();
  const token = String(params.token || "");
  const router = useRouter();
  const [invite, setInvite] = useState<InvitePreview | null>(null);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/auth/accept-invite?token=${encodeURIComponent(token)}`);
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Invalid invite");
        if (!cancelled) {
          setInvite(json.invite);
          setName(json.invite?.name || "");
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Invalid invite");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/accept-invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password, name }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not accept invite");
      router.replace("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not accept invite");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-shell">
      <form className="auth-card" onSubmit={onSubmit}>
        <div className="brand-mark" style={{ marginBottom: 16 }}>
          MU
        </div>
        <h1>Accept invite</h1>
        {loading ? (
          <p className="sub">Checking invite…</p>
        ) : invite ? (
          <>
            <p className="sub">
              Verify <strong style={{ color: "var(--ink)" }}>{invite.email}</strong> for{" "}
              <strong style={{ color: "var(--ink)" }}>{invite.orgId}</strong> ({invite.role.replace("_", " ")}
              ), then create your password.
            </p>
            {invite.status === "active" && (
              <div className="auth-error">This invite was already accepted. Please sign in.</div>
            )}
            {error && <div className="auth-error">{error}</div>}
            <label>
              Your name
              <input value={name} onChange={(e) => setName(e.target.value)} required />
            </label>
            <label>
              Password
              <input
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                required
              />
            </label>
            <label>
              Confirm password
              <input
                type="password"
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                minLength={8}
                required
              />
            </label>
            <button
              className="btn btn-primary"
              type="submit"
              disabled={busy || invite.status === "active"}
            >
              {busy ? "Creating account…" : "Verify & create account"}
            </button>
          </>
        ) : (
          <div className="auth-error">{error || "Invalid invite"}</div>
        )}
        <p className="sub" style={{ marginTop: 16 }}>
          Already set up? <a href="/login">Sign in</a>
        </p>
      </form>
    </div>
  );
}
