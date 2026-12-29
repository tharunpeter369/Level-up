import { SyllabusResponseSchema } from "@skillforge/shared";
import { getStudyCard } from "../content/visual-lessons.ts";
import { callApi } from "../lib/api-client.ts";
import type { SearchItem } from "../lib/smart-search.ts";
import { GlobalSearch } from "./GlobalSearch.tsx";

const CORE_PAGES: readonly SearchItem[] = [
  {
    id: "page-dashboard",
    title: "Dashboard",
    href: "/",
    kind: "page",
    subtitle: "Overview, weekly progress, and review streak",
    keywords: "home overview stats progress streak",
  },
  {
    id: "page-syllabus",
    title: "Syllabus",
    href: "/syllabus",
    kind: "page",
    subtitle: "All 9 modules and 212 engineering topics",
    keywords: "modules topics roadmap curriculum checklist",
  },
  {
    id: "page-problems",
    title: "Problems",
    href: "/problems",
    kind: "page",
    subtitle: "Logged coding problems and attempts",
    keywords: "leetcode practice solutions attempts",
  },
  {
    id: "page-sessions",
    title: "Sessions",
    href: "/sessions",
    kind: "page",
    subtitle: "Live study timer and weekly session log",
    keywords: "timer focus log history hours",
  },
];

function trimText(value: string | undefined, maxLength: number): string | undefined {
  if (!value) return undefined;
  const clean = value.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, maxLength - 1).trimEnd()}…`;
}

/**
 * Server Component that builds the compact global search index from the live syllabus
 * plus authored interactive Study Cards. Never throws if the API is offline.
 */
export async function SearchData() {
  const result = await callApi(SyllabusResponseSchema, "/syllabus");
  const items: SearchItem[] = [...CORE_PAGES];

  if (result.ok) {
    for (const mod of result.data.modules) {
      for (const section of mod.sections) {
        for (const topic of section.topics) {
          const card = getStudyCard(mod.number, topic.slug);
          const hasLesson = Boolean(card?.visual ?? card?.guide);
          const keywordParts: string[] = [mod.title, section.title];

          if (card) {
            if (card.guide?.wordsToKnow) {
              for (const item of card.guide.wordsToKnow) {
                keywordParts.push(item.term);
              }
            }
            if (card.guide?.interview?.howItIsAsked) {
              keywordParts.push(...card.guide.interview.howItIsAsked);
            }
            const mlTitle = card.guide?.translations?.ml?.category;
            if (mlTitle) keywordParts.push(mlTitle);
          }

          items.push({
            id: topic.id,
            title: topic.title,
            href: `/topics/${topic.id}`,
            kind: "topic",
            moduleNumber: mod.number,
            sectionNumber: section.number,
            tier: topic.tier,
            hasLesson,
            subtitle: trimText(card?.category ?? card?.oneLiner ?? section.title, 90),
            keywords: trimText(keywordParts.join(" "), 220),
          });
        }
      }
    }
  }

  return <GlobalSearch items={items} />;
}
