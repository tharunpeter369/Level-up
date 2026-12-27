import type { CardType, ErrorDetail, ManualCardType } from "@skillforge/shared";

export const MANUAL_CARD_TYPES: readonly { value: ManualCardType; label: string }[] = [
  { value: "concept", label: "Concept" },
  { value: "pattern", label: "Pattern" },
  { value: "complexity", label: "Complexity" },
  { value: "output", label: "Predict output" },
  { value: "cloze", label: "Cloze" },
];

export const CARD_TYPES: readonly {
  value: CardType;
  label: string;
  tone: "neutral" | "ok" | "warn" | "bad";
}[] = [
  { value: "concept", label: "Concept", tone: "neutral" },
  { value: "pattern", label: "Pattern", tone: "ok" },
  { value: "complexity", label: "Complexity", tone: "warn" },
  { value: "output", label: "Predict output", tone: "neutral" },
  { value: "cloze", label: "Cloze", tone: "neutral" },
  { value: "resolve", label: "Re-solve", tone: "warn" },
];

export function cardTypeMeta(type: CardType) {
  return (
    CARD_TYPES.find((entry) => entry.value === type) ?? {
      value: type,
      label: type,
      tone: "neutral" as const,
    }
  );
}

export function formatDueLabel(dueAtIso: string, now: Date = new Date()): string {
  const due = new Date(dueAtIso);
  if (Number.isNaN(due.getTime())) return "Scheduled";
  if (due.getTime() <= now.getTime()) return "Due now";
  const diffDays = Math.ceil((due.getTime() - now.getTime()) / (24 * 60 * 60 * 1000));
  if (diffDays <= 1) return "Due in 1d";
  if (diffDays < 30) return `Due in ${String(diffDays)}d`;
  return `Due ${new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(due)}`;
}

export function cardFieldErrors(details: readonly ErrorDetail[]): Record<string, string> {
  const map: Record<string, string> = {};
  for (const detail of details) {
    const key = detail.field.replace(/^body\./, "");
    map[key] ??= detail.message;
  }
  return map;
}
