import type { TopicStatus } from "@/lib/types";

const map: Record<TopicStatus, string> = {
  done: "badge-done",
  progress: "badge-progress",
  review: "badge-review",
  blocked: "badge-blocked",
  hold: "badge-hold",
};

export function Badge({ status, label }: { status: TopicStatus; label: string }) {
  return <span className={`badge ${map[status] || "badge-hold"}`}>{label}</span>;
}
