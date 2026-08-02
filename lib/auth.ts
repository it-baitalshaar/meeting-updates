import { cookies } from "next/headers";
import { Account, Client, ID, Query, Users } from "node-appwrite";
import { createAdminClient, getEnv, isAppwriteConfigured } from "./appwrite";
import {
  activateMembershipsForEmail,
  getMembershipByToken,
  listMemberships,
} from "./memberships";
import type { AuthUser, Membership, OrgId } from "./types";
import { SESSION_COOKIE } from "./types";

type Prefs = {
  globalRole?: string;
};

function createSessionClient(sessionSecret: string) {
  const { endpoint, projectId } = getEnv();
  return new Client().setEndpoint(endpoint).setProject(projectId).setSession(sessionSecret);
}

function createAnonClient() {
  const { endpoint, projectId } = getEnv();
  return new Client().setEndpoint(endpoint).setProject(projectId);
}

function platformAdminEmail() {
  return (process.env.PLATFORM_ADMIN_EMAIL || "").trim().toLowerCase();
}

export function isPlatformAdminEmail(email: string) {
  const admin = platformAdminEmail();
  return Boolean(admin && email.trim().toLowerCase() === admin);
}

async function ensurePlatformAdminPrefs(userId: string, email: string) {
  if (!isPlatformAdminEmail(email)) return false;
  const users = new Users(createAdminClient());
  const prefs = (await users.getPrefs(userId)) as Prefs;
  if (prefs?.globalRole === "platform_admin") return true;
  await users.updatePrefs(userId, { ...prefs, globalRole: "platform_admin" });
  return true;
}

async function buildAuthUser(
  user: { $id: string; email: string; name: string; prefs?: Prefs },
  memberships: Membership[]
): Promise<AuthUser> {
  const email = (user.email || "").toLowerCase();
  let isPlatformAdmin = user.prefs?.globalRole === "platform_admin" || isPlatformAdminEmail(email);
  if (isPlatformAdminEmail(email) && user.prefs?.globalRole !== "platform_admin") {
    await ensurePlatformAdminPrefs(user.$id, email);
    isPlatformAdmin = true;
  }

  const active = memberships.filter((m) => m.status === "active");
  const managedOrgIds = active.filter((m) => m.role === "org_admin").map((m) => m.orgId);
  const orgIds = isPlatformAdmin ? ([] as OrgId[]) : active.map((m) => m.orgId);

  return {
    id: user.$id,
    email,
    name: user.name || email.split("@")[0] || "User",
    isPlatformAdmin,
    memberships: active,
    orgIds,
    managedOrgIds,
    canAccessAdmin: isPlatformAdmin || managedOrgIds.length > 0,
  };
}

export async function setSessionCookie(secret: string) {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, secret, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearSessionCookie() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

export async function getSessionSecret(): Promise<string | null> {
  const jar = await cookies();
  return jar.get(SESSION_COOKIE)?.value || null;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  if (!isAppwriteConfigured()) return null;
  const secret = await getSessionSecret();
  if (!secret) return null;
  return resolveUserFromSession(secret);
}

export async function resolveUserFromSession(secret: string): Promise<AuthUser | null> {
  try {
    const account = new Account(createSessionClient(secret));
    const user = await account.get();
    const prefs = (await account.getPrefs()) as Prefs;
    const byUser = await listMemberships({ userId: user.$id });
    const byEmail = await listMemberships({ email: user.email });
    const merged = new Map<string, Membership>();
    for (const m of [...byUser, ...byEmail]) merged.set(m.id, m);
    return buildAuthUser({ ...user, prefs }, [...merged.values()]);
  } catch {
    return null;
  }
}

export async function requireUser(): Promise<AuthUser> {
  const user = await getCurrentUser();
  if (!user) throw new AuthError("Unauthorized", 401);
  return user;
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}

export function canAccessOrg(user: AuthUser, orgId: OrgId) {
  if (user.isPlatformAdmin) return true;
  return user.memberships.some((m) => m.orgId === orgId && m.status === "active");
}

export function canManageOrg(user: AuthUser, orgId: OrgId) {
  if (user.isPlatformAdmin) return true;
  return user.managedOrgIds.includes(orgId);
}

export async function loginWithEmailPassword(email: string, password: string) {
  if (!isAppwriteConfigured()) throw new AuthError("Appwrite is not configured", 503);
  const normalized = email.trim().toLowerCase();

  // Verify credentials (Account session from a key-less client often has no usable secret).
  const account = new Account(createAnonClient());
  let verifiedUserId: string;
  try {
    const probe = await account.createEmailPasswordSession(normalized, password);
    verifiedUserId = probe.userId;
    if (probe.secret) {
      try {
        await new Account(createSessionClient(probe.secret)).deleteSession("current");
      } catch {
        /* ignore */
      }
    }
  } catch {
    throw new AuthError("Invalid email or password", 401);
  }

  // Server session (Users API) always returns a secret we can store in an httpOnly cookie.
  const users = new Users(createAdminClient());
  const session = await users.createSession(verifiedUserId);
  if (!session.secret) {
    throw new AuthError("Could not create session", 500);
  }
  await ensurePlatformAdminPrefs(verifiedUserId, normalized);
  const user = await resolveUserFromSession(session.secret);
  return { user, sessionSecret: session.secret };
}

export async function logout() {
  const secret = await getSessionSecret();
  if (secret && isAppwriteConfigured()) {
    try {
      const account = new Account(createSessionClient(secret));
      await account.deleteSession("current");
    } catch {
      /* ignore */
    }
  }
  await clearSessionCookie();
}

export async function acceptInvite(input: {
  token: string;
  password: string;
  name: string;
}): Promise<{ user: AuthUser | null; sessionSecret: string }> {
  if (!isAppwriteConfigured()) throw new AuthError("Appwrite is not configured", 503);
  const membership = await getMembershipByToken(input.token);
  if (!membership || membership.status === "disabled") {
    throw new AuthError("Invalid or expired invite", 400);
  }
  if (membership.status === "active" && membership.userId) {
    throw new AuthError("Invite already accepted. Please log in.", 400);
  }

  const password = input.password;
  if (password.length < 8) throw new AuthError("Password must be at least 8 characters", 400);

  const name = (input.name || membership.name || membership.email.split("@")[0]).trim();
  const email = membership.email;
  const users = new Users(createAdminClient());

  const existing = await users.list([Query.equal("email", email), Query.limit(1)]);
  let userId: string;

  if (existing.total > 0 && existing.users[0]) {
    userId = existing.users[0].$id;
    await users.updatePassword(userId, password);
    if (name) await users.updateName(userId, name);
  } else {
    const created = await users.create(ID.unique(), email, undefined, password, name);
    userId = created.$id;
  }

  await users.updateEmailVerification(userId, true);
  await ensurePlatformAdminPrefs(userId, email);
  await activateMembershipsForEmail(email, userId, name);

  const session = await users.createSession(userId);
  if (!session.secret) {
    throw new AuthError("Could not create session", 500);
  }
  const user = await resolveUserFromSession(session.secret);
  return { user, sessionSecret: session.secret };
}

export async function getInvitePreview(token: string) {
  const membership = await getMembershipByToken(token);
  if (!membership || membership.status === "disabled") return null;
  return {
    email: membership.email,
    orgId: membership.orgId,
    role: membership.role,
    name: membership.name,
    status: membership.status,
  };
}
