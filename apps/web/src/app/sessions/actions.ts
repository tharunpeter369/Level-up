"use server";
// Server actions for study sessions & the live timer. The API validates every value.
import {
  StartStudySessionResponseSchema,
  StopStudySessionResponseSchema,
  StudySessionItemSchema,
  type CreateStudySession,
  type StopStudySession,
  type UpdateStudySession,
} from "@skillforge/shared";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { callApi, type ApiFailure } from "../../lib/api-client.ts";

const NoContent = z.undefined();
const sessionPath = (id: string) => `/study-sessions/${encodeURIComponent(id)}`;

export type StartActionResult =
  { ok: true; previousOutcome: "none" | "saved" | "discarded" } | { ok: false; error: ApiFailure };

export type StopActionResult =
  | { ok: true; outcome: "saved" | "discarded"; minutes: number | null }
  | { ok: false; error: ApiFailure };

export async function startTimer(topicId: string, stopCurrent = false): Promise<StartActionResult> {
  const result = await callApi(StartStudySessionResponseSchema, "/study-sessions/start", {
    method: "POST",
    body: { topicId, stopCurrent },
  });
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath("/", "layout");
  return { ok: true, previousOutcome: result.data.previousOutcome };
}

export async function stopTimer(input: StopStudySession): Promise<StopActionResult> {
  const result = await callApi(StopStudySessionResponseSchema, "/study-sessions/stop", {
    method: "POST",
    body: input,
  });
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath("/", "layout");
  return {
    ok: true,
    outcome: result.data.outcome,
    minutes: result.data.session?.minutes ?? null,
  };
}

export async function createManualSession(input: CreateStudySession): Promise<ApiFailure | null> {
  const result = await callApi(StudySessionItemSchema, "/study-sessions", {
    method: "POST",
    body: input,
  });
  if (!result.ok) return result.error;
  revalidatePath("/", "layout");
  return null;
}

export async function updateManualSession(
  id: string,
  input: UpdateStudySession,
): Promise<ApiFailure | null> {
  const result = await callApi(StudySessionItemSchema, sessionPath(id), {
    method: "PATCH",
    body: input,
  });
  if (!result.ok) return result.error;
  revalidatePath("/", "layout");
  return null;
}

export async function deleteManualSession(id: string): Promise<ApiFailure | null> {
  const result = await callApi(NoContent, sessionPath(id), { method: "DELETE" });
  if (!result.ok) return result.error;
  revalidatePath("/", "layout");
  return null;
}
