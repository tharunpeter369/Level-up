// The one way server code talks to our API: every answer is checked against a shared schema.
import { ErrorResponseSchema, type ErrorDetail } from "@skillforge/shared";
import type { z } from "zod";
import { loadConfig } from "../config.ts";
import { API_TIMEOUT_MS, apiAuthHeaders } from "./api-request.ts";

export interface ApiFailure {
  /** 0 when the API gave no usable answer. */
  status: number;
  message: string;
  details: ErrorDetail[];
}

export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: ApiFailure };

export interface ApiRequest {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  /** Undefined and empty values are left out of the URL. */
  query?: Record<string, string | undefined>;
}

function failure(status: number, message: string, details: ErrorDetail[] = []) {
  return { ok: false as const, error: { status, message, details } };
}

/** Never throws for API problems: forms show the message next to the field it belongs to. */
export async function callApi<T>(
  schema: z.ZodType<T>,
  path: string,
  { method = "GET", body, query = {} }: ApiRequest = {},
  {
    apiUrl = loadConfig().API_URL,
    apiSecret = loadConfig().API_SECRET,
    fetchFn = fetch,
  }: { apiUrl?: string; apiSecret?: string; fetchFn?: typeof fetch } = {},
): Promise<ApiResult<T>> {
  const url = new URL(path, apiUrl);
  for (const [key, value] of Object.entries(query)) {
    if (value) url.searchParams.set(key, value);
  }

  let res: Response;
  let json: unknown;
  try {
    res = await fetchFn(url, {
      method,
      cache: "no-store",
      signal: AbortSignal.timeout(API_TIMEOUT_MS),
      headers: {
        ...apiAuthHeaders(apiSecret),
        ...(body === undefined ? {} : { "content-type": "application/json" }),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const text = await res.text();
    json = text === "" ? undefined : JSON.parse(text);
  } catch {
    return failure(0, "Can't reach the API. Check that it's running, then try again.");
  }

  if (!res.ok) {
    const parsed = ErrorResponseSchema.safeParse(json);
    if (!parsed.success) return failure(res.status, "Something went wrong. Please try again.");
    return failure(res.status, parsed.data.error.message, parsed.data.error.details);
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success) return failure(0, "The API sent an unexpected response.");
  return { ok: true, data: parsed.data };
}
