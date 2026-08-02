import { SEED_ORGS, SEED_TOPICS, SEED_UPDATES, MEETING_META, slugifyTopicId } from "./seed-data";
import type { MeetingUpdate, Organization, OrgId, Topic, TopicId, TopicStatus } from "./types";
import { STATUS_LABELS } from "./types";

let orgs = structuredClone(SEED_ORGS);
let topics = structuredClone(SEED_TOPICS);
let updates = structuredClone(SEED_UPDATES);
let meta = structuredClone(MEETING_META);

export function localListOrgs(): Organization[] {
  return [...orgs].sort((a, b) => a.sortOrder - b.sortOrder);
}

export function localListTopics(orgId?: OrgId) {
  const list = orgId ? topics.filter((t) => t.orgId === orgId) : [...topics];
  return list.sort((a, b) => a.sortOrder - b.sortOrder);
}

export function localListUpdates(topicId?: TopicId) {
  const list = topicId ? updates.filter((u) => u.topicId === topicId) : [...updates];
  return list.sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function localCreateUpdate(input: {
  topicId: TopicId;
  date: string;
  author: string;
  text: string;
  status?: TopicStatus;
}) {
  const item: MeetingUpdate = {
    id: "local_" + Date.now(),
    topicId: input.topicId,
    date: input.date,
    author: input.author,
    text: input.text,
    createdAt: new Date().toISOString(),
  };
  updates.unshift(item);
  if (input.status) {
    topics = topics.map((t) =>
      t.id === input.topicId
        ? { ...t, status: input.status!, statusLabel: STATUS_LABELS[input.status!] }
        : t
    );
  }
  meta.lastMeetingDate = input.date;
  return item;
}

export function localCreateTopic(input: {
  orgId: OrgId;
  title: string;
  short?: string;
  summary?: string;
  icon?: string;
  status?: TopicStatus;
}): Topic {
  const status = input.status || "progress";
  let id = slugifyTopicId(input.title);
  if (topics.some((t) => t.id === id)) id = `${id}-${Date.now().toString(36).slice(-4)}`;
  const maxSort = Math.max(0, ...topics.filter((t) => t.orgId === input.orgId).map((t) => t.sortOrder));
  const topic: Topic = {
    id,
    orgId: input.orgId,
    title: input.title.trim(),
    short: (input.short || input.title).trim(),
    summary: (input.summary || input.short || input.title).trim(),
    decision: "",
    decisionBy: "",
    icon: input.icon || "📝",
    status,
    statusLabel: STATUS_LABELS[status],
    sortOrder: maxSort + 1,
  };
  topics.push(topic);
  return topic;
}

export function localUpdateTopic(
  topicId: TopicId,
  input: {
    decision?: string;
    decisionBy?: string;
    status?: TopicStatus;
    updatedBy?: string;
    updatedByUserId?: string;
  }
): Topic {
  let updated: Topic | null = null;
  topics = topics.map((t) => {
    if (t.id !== topicId) return t;
    updated = {
      ...t,
      decision: input.decision !== undefined ? input.decision : t.decision,
      decisionBy: input.decisionBy !== undefined ? input.decisionBy : t.decisionBy,
      status: input.status || t.status,
      statusLabel: input.status ? STATUS_LABELS[input.status] : t.statusLabel,
      updatedBy: input.updatedBy || t.updatedBy,
      updatedByUserId: input.updatedByUserId || t.updatedByUserId,
      updatedAt: input.updatedBy ? new Date().toISOString() : t.updatedAt,
    };
    return updated;
  });
  if (!updated) throw new Error("Issue not found");
  return updated;
}

export function localMoveTopic(topicId: TopicId, orgId: OrgId): Topic {
  const maxSort = Math.max(0, ...topics.filter((t) => t.orgId === orgId).map((t) => t.sortOrder));
  let moved: Topic | null = null;
  topics = topics.map((t) => {
    if (t.id !== topicId) return t;
    moved = { ...t, orgId, sortOrder: maxSort + 1 };
    return moved;
  });
  if (!moved) throw new Error("Issue not found");
  return moved;
}

export function localGetMeta() {
  return meta;
}

export function localReset() {
  orgs = structuredClone(SEED_ORGS);
  topics = structuredClone(SEED_TOPICS);
  updates = structuredClone(SEED_UPDATES);
  meta = structuredClone(MEETING_META);
}
