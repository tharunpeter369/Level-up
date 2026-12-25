import { notFound } from "next/navigation";
import type { ApiResult } from "./api-client.ts";

/**
 * For pages: the data, or the 404 page, or the error page. A page only reads, so when the API
 * refuses its input (400), the address itself is wrong, like /problems/abc.
 */
export function dataOrErrorPage<T>(result: ApiResult<T>): T {
  if (result.ok) return result.data;
  if (result.error.status === 404 || result.error.status === 400) notFound();
  throw new Error(result.error.message);
}
