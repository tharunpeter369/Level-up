import type { Tier, TopicStatus } from "@skillforge/shared";

export const TOPIC_STATUSES: { value: TopicStatus; label: string }[] = [
  { value: "not_started", label: "Not started" },
  { value: "learning", label: "Learning" },
  { value: "done", label: "Done" },
  { value: "needs_revision", label: "Needs revision" },
];

export const TIER_OPTIONS: { value: Tier; label: string }[] = [
  { value: "core", label: "Core" },
  { value: "adv", label: "Adv" },
];

export function statusLabel(status: TopicStatus): string {
  return TOPIC_STATUSES.find((item) => item.value === status)?.label ?? status;
}

export function progressPercent(done: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((done / total) * 100);
}
