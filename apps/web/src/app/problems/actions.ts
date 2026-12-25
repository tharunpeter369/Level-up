"use server";
// Server actions: the browser calls these like functions, but they run on the Next.js server.
// They trust nothing from the browser: the API validates every value.
import {
  AttemptDeletedSchema,
  ProblemDetailSchema,
  ProblemMatchSchema,
  type AttemptFields,
  type LogProblem,
  type ProblemDetail,
  type ProblemFields,
} from "@skillforge/shared";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { callApi, type ApiFailure } from "../../lib/api-client.ts";

const NoContent = z.undefined();

/** Ids go into URL paths, so they are escaped even though our own pages only send UUIDs. */
const problemPath = (id: string) => `/problems/${encodeURIComponent(id)}`;
const attemptPath = (id: string) => `/attempts/${encodeURIComponent(id)}`;

/** On success these redirect and never return; otherwise they return what went wrong. */
export async function logProblem(input: LogProblem): Promise<ApiFailure> {
  const result = await callApi(ProblemDetailSchema, "/problems", { method: "POST", body: input });
  if (!result.ok) return result.error;
  revalidatePath("/problems", "layout");
  redirect("/problems");
}

export async function updateProblem(id: string, fields: ProblemFields): Promise<ApiFailure> {
  const result = await callApi(ProblemDetailSchema, problemPath(id), {
    method: "PATCH",
    body: fields,
  });
  if (!result.ok) return result.error;
  revalidatePath("/problems", "layout");
  redirect(problemPath(result.data.id));
}

export async function deleteProblem(id: string): Promise<ApiFailure> {
  const result = await callApi(NoContent, problemPath(id), { method: "DELETE" });
  if (!result.ok) return result.error;
  revalidatePath("/problems", "layout");
  redirect("/problems");
}

export async function updateAttempt(id: string, fields: AttemptFields): Promise<ApiFailure | null> {
  const result = await callApi(NoContent, attemptPath(id), { method: "PATCH", body: fields });
  if (!result.ok) return result.error;
  revalidatePath("/problems", "layout");
  return null;
}

export async function deleteAttempt(id: string): Promise<ApiFailure | null> {
  const result = await callApi(AttemptDeletedSchema, attemptPath(id), { method: "DELETE" });
  if (!result.ok) return result.error;
  revalidatePath("/problems", "layout");
  if (result.data.problemDeleted) redirect("/problems");
  return null;
}

/**
 * Null when nothing matches. Undefined when the search itself failed: the form then stays as it
 * is, and saving still finds duplicates.
 */
export async function findLoggedProblem(
  url: string,
  title: string,
): Promise<ProblemDetail | null | undefined> {
  const result = await callApi(ProblemMatchSchema, "/problems/match", { query: { url, title } });
  if (result.ok) return result.data.problem;
  // 400: a link or title the API refuses, like one that is too long, so it can't be logged yet.
  // Saving then shows the API's message next to the field.
  return result.error.status === 400 ? null : undefined;
}
