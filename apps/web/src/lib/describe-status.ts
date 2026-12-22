import type { ApiStatus } from "./api.ts";

export interface StatusMessage {
  tone: "ok" | "bad";
  text: string;
}

/** One sentence for the footer. In development it also says which command fixes the problem. */
export function describeStatus(status: ApiStatus, isDevelopment: boolean): StatusMessage {
  const hint = (command: string) => (isDevelopment ? ` Run ${command}.` : "");
  switch (status.api) {
    case "unreachable":
      return { tone: "bad", text: `Can't reach the API.${hint("pnpm dev")}` };
    case "invalid-response":
      return { tone: "bad", text: "The API sent an unexpected response." };
    case "up":
      return status.database === "up"
        ? { tone: "ok", text: "All systems working" }
        : { tone: "bad", text: `The database is down.${hint("pnpm db:up")}` };
  }
}
