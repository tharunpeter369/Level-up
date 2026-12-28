import type { VisualLesson } from "@skillforge/shared";
import { ArrayStepPlayer } from "./ArrayStepPlayer.tsx";
import { ComparePlayer } from "./ComparePlayer.tsx";
import { FlowStepPlayer } from "./FlowStepPlayer.tsx";

export function VisualLessonPlayer({ lesson }: { lesson: VisualLesson }) {
  switch (lesson.kind) {
    case "array":
      return <ArrayStepPlayer lesson={lesson} />;
    case "flow":
      return <FlowStepPlayer lesson={lesson} />;
    case "compare":
      return <ComparePlayer lesson={lesson} />;
  }
}
