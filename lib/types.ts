export type TopicStatus = "done" | "progress" | "review" | "blocked" | "hold";

export type TopicId = "etisalat" | "router" | "erp" | "server" | "firewall";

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
  title: string;
  short: string;
  status: TopicStatus;
  statusLabel: string;
  icon: string;
  summary: string;
  sortOrder: number;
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
