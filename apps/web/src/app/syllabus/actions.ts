"use server";
// Server actions for syllabus status changes and "Done when" checks.
import {
  DoneWhenCheckResponseSchema,
  SaveTopicNoteResponseSchema,
  TopicProgressResponseSchema,
  type TopicNote,
  type TopicStatus,
} from "@skillforge/shared";
import { revalidatePath } from "next/cache";
import { callApi, type ApiFailure } from "../../lib/api-client.ts";

export type ProgressActionResult =
  { ok: true; status: TopicStatus } | { ok: false; error: ApiFailure };
export type DoneWhenActionResult =
  { ok: true; passedAt: string | null; passedOn: string | null } | { ok: false; error: ApiFailure };
export type NoteActionResult =
  { ok: true; note: TopicNote | null } | { ok: false; error: ApiFailure };

export async function setTopicStatus(
  topicId: string,
  status: TopicStatus,
): Promise<ProgressActionResult> {
  const result = await callApi(
    TopicProgressResponseSchema,
    `/topics/${encodeURIComponent(topicId)}/progress`,
    { method: "PATCH", body: { status } },
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath("/syllabus");
  revalidatePath(`/topics/${encodeURIComponent(topicId)}`);
  revalidatePath("/modules", "layout");
  return { ok: true, status: result.data.status };
}

export async function setDoneWhenCheck(
  itemId: string,
  moduleId: string,
  passed: boolean,
): Promise<DoneWhenActionResult> {
  const result = await callApi(
    DoneWhenCheckResponseSchema,
    `/done-when/${encodeURIComponent(itemId)}/check`,
    { method: "PUT", body: { passed } },
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath("/syllabus");
  revalidatePath(`/modules/${encodeURIComponent(moduleId)}`);
  return { ok: true, passedAt: result.data.passedAt, passedOn: result.data.passedOn };
}

export async function saveTopicNote(topicId: string, bodyMd: string): Promise<NoteActionResult> {
  const result = await callApi(
    SaveTopicNoteResponseSchema,
    `/topics/${encodeURIComponent(topicId)}/note`,
    { method: "PUT", body: { bodyMd } },
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath(`/topics/${encodeURIComponent(topicId)}`);
  return { ok: true, note: result.data.note };
}
