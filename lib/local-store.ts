import { SEED_TOPICS, SEED_UPDATES, MEETING_META } from "./seed-data";
import type { MeetingUpdate, Topic, TopicId, TopicStatus } from "./types";
import { STATUS_LABELS } from "./types";

/** In-memory fallback when Appwrite is not configured (local preview only). */
let topics = structuredClone(SEED_TOPICS);
let updates = structuredClone(SEED_UPDATES);
let meta = structuredClone(MEETING_META);

export function localListTopics() {
  return [...topics].sort((a, b) => a.sortOrder - b.sortOrder);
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

export function localGetMeta() {
  return meta;
}

export function localReset() {
  topics = structuredClone(SEED_TOPICS);
  updates = structuredClone(SEED_UPDATES);
  meta = structuredClone(MEETING_META);
}

export type { Topic };
