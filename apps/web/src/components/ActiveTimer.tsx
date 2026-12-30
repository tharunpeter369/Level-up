import { CurrentStudySessionSchema } from "@skillforge/shared";
import { callApi } from "../lib/api-client.ts";
import { TimerIndicator } from "./TimerIndicator.tsx";

/** Server Component that loads the running timer for the left rail (spec STUDY-2). */
export async function ActiveTimer() {
  const result = await callApi(CurrentStudySessionSchema, "/study-sessions/current");
  // A timer may well be running (it lives in the database), so don't claim there is none.
  if (!result.ok) return <TimerIndicator session={null} idleText="Can't load the timer" />;
  const { session } = result.data;
  return (
    <TimerIndicator
      session={session ? { topicTitle: session.topicTitle, startedAt: session.startedAt } : null}
    />
  );
}
