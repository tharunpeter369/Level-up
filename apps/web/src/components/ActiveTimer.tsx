import { CurrentStudySessionSchema } from "@skillforge/shared";
import { callApi } from "../lib/api-client.ts";
import { TimerIndicator } from "./TimerIndicator.tsx";

/** Server Component that loads the running timer for the left rail (spec STUDY-2). */
export async function ActiveTimer() {
  const result = await callApi(CurrentStudySessionSchema, "/study-sessions/current");
  const session = result.ok ? result.data.session : null;
  return (
    <TimerIndicator
      session={session ? { topicTitle: session.topicTitle, startedAt: session.startedAt } : null}
    />
  );
}
