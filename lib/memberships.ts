import { randomBytes } from "crypto";
import { ID, Permission, Query, Role, Users } from "node-appwrite";
import { createAdminClient, getDatabases, getEnv } from "./appwrite";
import type { Membership, MembershipStatus, OrgId, OrgRole } from "./types";

const docPerms = () => [
  Permission.read(Role.any()),
  Permission.update(Role.any()),
  Permission.delete(Role.any()),
];

function membershipsCollectionId() {
  return process.env.APPWRITE_MEMBERSHIPS_COLLECTION_ID || "memberships";
}

export function mapMembership(doc: Record<string, unknown>): Membership {
  return {
    id: String(doc.$id || ""),
    email: String(doc.email || "").toLowerCase(),
    userId: String(doc.userId || ""),
    orgId: String(doc.orgId || "") as OrgId,
    role: (doc.role as OrgRole) || "member",
    status: (doc.status as MembershipStatus) || "pending",
    inviteToken: String(doc.inviteToken || ""),
    invitedByUserId: String(doc.invitedByUserId || ""),
    name: String(doc.name || ""),
  };
}

export function newInviteToken() {
  return randomBytes(24).toString("hex");
}

export async function listMemberships(filters?: {
  orgId?: OrgId;
  userId?: string;
  email?: string;
  status?: MembershipStatus;
}): Promise<Membership[]> {
  const db = getDatabases();
  const { databaseId } = getEnv();
  const queries = [Query.limit(200)];
  if (filters?.orgId) queries.unshift(Query.equal("orgId", filters.orgId));
  if (filters?.userId) queries.unshift(Query.equal("userId", filters.userId));
  if (filters?.email) queries.unshift(Query.equal("email", filters.email.toLowerCase()));
  if (filters?.status) queries.unshift(Query.equal("status", filters.status));

  try {
    const res = await db.listDocuments(databaseId, membershipsCollectionId(), queries);
    return res.documents.map((d) => mapMembership(d as unknown as Record<string, unknown>));
  } catch {
    return [];
  }
}

export async function getMembershipByToken(token: string): Promise<Membership | null> {
  const db = getDatabases();
  const { databaseId } = getEnv();
  const res = await db.listDocuments(databaseId, membershipsCollectionId(), [
    Query.equal("inviteToken", token),
    Query.limit(1),
  ]);
  const doc = res.documents[0];
  return doc ? mapMembership(doc as unknown as Record<string, unknown>) : null;
}

export async function getMembershipById(id: string): Promise<Membership | null> {
  const db = getDatabases();
  const { databaseId } = getEnv();
  try {
    const doc = await db.getDocument(databaseId, membershipsCollectionId(), id);
    return mapMembership(doc as unknown as Record<string, unknown>);
  } catch {
    return null;
  }
}

export async function createMembershipInvite(input: {
  email: string;
  orgId: OrgId;
  role: OrgRole;
  invitedByUserId: string;
  name?: string;
}): Promise<Membership> {
  const db = getDatabases();
  const { databaseId } = getEnv();
  const email = input.email.trim().toLowerCase();
  if (!email || !input.orgId) throw new Error("email and orgId are required");

  const existing = await listMemberships({ email, orgId: input.orgId });
  const activeOrPending = existing.find((m) => m.status === "active" || m.status === "pending");
  if (activeOrPending) {
    throw new Error("This email already has a membership for that organization.");
  }

  const inviteToken = newInviteToken();
  const doc = await db.createDocument(
    databaseId,
    membershipsCollectionId(),
    ID.unique(),
    {
      email,
      userId: "",
      orgId: input.orgId,
      role: input.role,
      status: "pending",
      inviteToken,
      invitedByUserId: input.invitedByUserId,
      name: (input.name || "").trim(),
    },
    docPerms()
  );
  return mapMembership(doc as unknown as Record<string, unknown>);
}

export async function updateMembership(
  id: string,
  patch: Partial<{
    userId: string;
    role: OrgRole;
    status: MembershipStatus;
    name: string;
    inviteToken: string;
  }>
): Promise<Membership> {
  const db = getDatabases();
  const { databaseId } = getEnv();
  const data: Record<string, string> = {};
  if (patch.userId !== undefined) data.userId = patch.userId;
  if (patch.role !== undefined) data.role = patch.role;
  if (patch.status !== undefined) data.status = patch.status;
  if (patch.name !== undefined) data.name = patch.name;
  if (patch.inviteToken !== undefined) data.inviteToken = patch.inviteToken;
  const doc = await db.updateDocument(databaseId, membershipsCollectionId(), id, data);
  return mapMembership(doc as unknown as Record<string, unknown>);
}

export async function resendMembershipInvite(id: string): Promise<Membership> {
  return updateMembership(id, { inviteToken: newInviteToken(), status: "pending" });
}

export async function activateMembershipsForEmail(email: string, userId: string, name: string) {
  const pending = await listMemberships({ email: email.toLowerCase() });
  const results: Membership[] = [];
  for (const m of pending) {
    if (m.status === "disabled") continue;
    if (m.status === "pending" || !m.userId) {
      results.push(
        await updateMembership(m.id, {
          userId,
          name: name || m.name,
          status: "active",
        })
      );
    }
  }
  return results;
}

export function getUsersService() {
  return new Users(createAdminClient());
}
