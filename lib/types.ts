export type TopicStatus = "done" | "progress" | "review" | "blocked" | "hold";

/** Stable slug for an issue/topic (e.g. etisalat, device-upgrades-essa-aamir). */
export type TopicId = string;

export type OrgId = "al-saqiya" | "bait-al-shaar" | string;

export interface Organization {
  id: OrgId;
  name: string;
  short: string;
  icon: string;
  sortOrder: number;
}

export interface MeetingUpdate {
  id: string;
  topicId: TopicId;
  date: string;
  author: string;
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
