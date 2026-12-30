import type { VisualLesson } from "@skillforge/shared";
import { ArrayStepPlayer } from "./ArrayStepPlayer.tsx";
import { ComparePlayer } from "./ComparePlayer.tsx";
import { FlowStepPlayer } from "./FlowStepPlayer.tsx";
import { StoryPlayer } from "./StoryPlayer.tsx";

export function VisualLessonPlayer({
  lesson,
  lang = "en",
}: {
  lesson: VisualLesson;
  lang?: "en" | "ml";
}) {
  switch (lesson.kind) {
    case "array":
      return <ArrayStepPlayer lesson={lesson} lang={lang} />;
    case "flow":
      return <FlowStepPlayer lesson={lesson} lang={lang} />;
    case "compare":
      return <ComparePlayer lesson={lesson} lang={lang} />;
    case "story":
      return <StoryPlayer lesson={lesson} lang={lang} />;
  }
}
