export type TopicStatus = "done" | "progress" | "review" | "blocked" | "hold";

/** Stable slug for an issue/topic (e.g. etisalat, device-upgrades-essa-aamir). */
export type TopicId = string;

export type OrgId = "al-saqiya" | "bait-al-shaar" | string;

export type OrgRole = "org_admin" | "member";
export type MembershipStatus = "pending" | "active" | "disabled";

export interface Organization {
  id: OrgId;
  name: string;
  short: string;
  icon: string;
  sortOrder: number;
}

export interface Membership {
  id: string;
  email: string;
  userId: string;
  orgId: OrgId;
  role: OrgRole;
  status: MembershipStatus;
  inviteToken: string;
  invitedByUserId: string;
  name: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  isPlatformAdmin: boolean;
  memberships: Membership[];
  /** Orgs the user can access (active memberships, or all if platform admin). */
  orgIds: OrgId[];
  /** Orgs where the user is org_admin. */
  managedOrgIds: OrgId[];
  canAccessAdmin: boolean;
}

export interface MeetingUpdate {
  id: string;
  topicId: TopicId;
  date: string;
  author: string;
  authorUserId?: string;
  text: string;
  createdAt?: string;
}

export interface Topic {
  id: TopicId;
  orgId: OrgId;
  title: string;
  short: string;
  status: TopicStatus;
  statusLabel: string;
  icon: string;
  summary: string;
  /** What was decided for this issue (editable). */
  decision: string;
  /** Who made / owns the decision (name or role). */
  decisionBy: string;
  sortOrder: number;
  /** Appwrite document $id — needed for updates/moves */
  docId?: string;
  updatedBy?: string;
  updatedByUserId?: string;
  updatedAt?: string;
}

export interface MeetingMeta {
  company: string;
  meetingTitle: string;
  lastMeetingDate: string;
  attendees: string[];
}

export const STATUS_LABELS: Record<TopicStatus, string> = {
  done: "Decision Made",
  progress: "In Progress",
  review: "Under Review",
  blocked: "Still Open",
  hold: "On Hold",
};

export const DEFAULT_ORG_ID: OrgId = "al-saqiya";

export const SESSION_COOKIE = "mu_session";
