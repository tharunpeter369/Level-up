"use server";
// Server actions for flashcards CRUD (spec: docs/specs/phase-2.md, CARD-1 to CARD-5).
import { CardArchiveResponseSchema, CardItemSchema, type CardFields } from "@skillforge/shared";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { callApi, type ApiFailure } from "../../lib/api-client.ts";

const cardPath = (id: string) => `/cards/${encodeURIComponent(id)}`;

export async function createCard(fields: CardFields): Promise<ApiFailure> {
  const result = await callApi(CardItemSchema, "/cards", { method: "POST", body: fields });
  if (!result.ok) return result.error;
  revalidatePath("/cards", "layout");
  redirect("/cards");
}

export async function updateCard(id: string, fields: CardFields): Promise<ApiFailure> {
  const result = await callApi(CardItemSchema, cardPath(id), { method: "PATCH", body: fields });
  if (!result.ok) return result.error;
  revalidatePath("/cards", "layout");
  redirect(cardPath(result.data.id));
}

export async function archiveCard(id: string): Promise<string | null> {
  const result = await callApi(CardArchiveResponseSchema, cardPath(id), { method: "DELETE" });
  if (!result.ok) return result.error.message;
  revalidatePath("/cards", "layout");
  redirect("/cards");
}
