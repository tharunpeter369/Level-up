// Syllabus, module, and topic rules (spec SYL-1 to SYL-7). No Fastify or Drizzle here.
import type {
  DoneWhenCheckResponse,
  DoneWhenItem,
  LinkedProblem,
  ModuleDetail,
  ProgressCount,
  SaveTopicNote,
  SaveTopicNoteResponse,
  SetDoneWhenCheck,
  StudySessionItem,
  SyllabusModule,
  SyllabusQuery,
  SyllabusResponse,
  SyllabusSection,
  Tier,
  TopicDetail,
  TopicProgressResponse,
  TopicStatus,
} from "@skillforge/shared";
import { calendarDay } from "../../lib/calendar-day.ts";
import { NotFoundError } from "../../lib/errors.ts";
import { utcToZonedParts } from "../../lib/timezone-time.ts";

export interface RawSyllabusModule {
  id: string;
  number: number;
  title: string;
  sortOrder: number;
}

export interface RawSyllabusSection {
  id: string;
  moduleId: string;
  number: string;
  title: string;
  sortOrder: number;
}

export interface RawSyllabusTopic {
  id: string;
  moduleId: string;
  sectionId: string;
  slug: string;
  title: string;
  tier: Tier;
  sortOrder: number;
  status: TopicStatus;
}

export interface RawDoneWhenItem {
  id: string;
  moduleId: string;
  slug: string;
  text: string;
  sortOrder: number;
  passedAt: Date | null;
}

export interface RawTopicSession {
  id: string;
  topicId: string;
  topicTitle: string;
  sectionNumber: string;
  startedAt: Date;
  endedAt: Date;
  note: string | null;
}

export interface RawTopicNote {
  bodyMd: string;
  updatedAt: Date;
}

export interface SyllabusRepository {
  findTimezone(userId: string): Promise<string | undefined>;
  listTree(userId: string): Promise<{
    modules: RawSyllabusModule[];
    sections: RawSyllabusSection[];
    topics: RawSyllabusTopic[];
    doneWhen: { moduleId: string; total: number; done: number }[];
  }>;
  findModule(userId: string, moduleId: string): Promise<RawSyllabusModule | undefined>;
  listModuleTopics(userId: string, moduleId: string): Promise<RawSyllabusTopic[]>;
  listModuleDoneWhen(userId: string, moduleId: string): Promise<RawDoneWhenItem[]>;
  findActiveDoneWhenItem(itemId: string): Promise<{ id: string } | undefined>;
  setDoneWhenCheck(
    userId: string,
    itemId: string,
    passed: boolean,
    now: Date,
  ): Promise<Date | null>;
  findActiveTopic(
    userId: string,
    topicId: string,
  ): Promise<
    | {
        id: string;
        slug: string;
        title: string;
        tier: Tier;
        status: TopicStatus;
        module: { id: string; number: number; title: string };
        section: { id: string; number: string; title: string };
      }
    | undefined
  >;
  setTopicStatus(userId: string, topicId: string, status: TopicStatus): Promise<void>;
  findTopicNote(userId: string, topicId: string): Promise<RawTopicNote | undefined>;
  upsertTopicNote(
    userId: string,
    topicId: string,
    bodyMd: string,
    now: Date,
  ): Promise<RawTopicNote | null>;
  listTopicSessions(userId: string, topicId: string): Promise<RawTopicSession[]>;
  listTopicProblems(userId: string, topicId: string): Promise<LinkedProblem[]>;
}

function countProgress(topics: RawSyllabusTopic[]): { core: ProgressCount; all: ProgressCount } {
  const coreTopics = topics.filter((t) => t.tier === "core");
  return {
    core: {
      done: coreTopics.filter((t) => t.status === "done").length,
      total: coreTopics.length,
    },
    all: {
      done: topics.filter((t) => t.status === "done").length,
      total: topics.length,
    },
  };
}

export function createSyllabusService(repository: SyllabusRepository, now: () => Date) {
  return {
    async list(userId: string, query: SyllabusQuery): Promise<SyllabusResponse> {
      const tree = await repository.listTree(userId);
      const hasFilter = query.tier !== undefined || query.status !== undefined;

      const topicsByModule = new Map<string, RawSyllabusTopic[]>();
      for (const topic of tree.topics) {
        const list = topicsByModule.get(topic.moduleId) ?? [];
        list.push(topic);
        topicsByModule.set(topic.moduleId, list);
      }

      const sectionsByModule = new Map<string, RawSyllabusSection[]>();
      for (const section of tree.sections) {
        const list = sectionsByModule.get(section.moduleId) ?? [];
        list.push(section);
        sectionsByModule.set(section.moduleId, list);
      }

      const doneWhenByModule = new Map(tree.doneWhen.map((row) => [row.moduleId, row]));

      const modules: SyllabusModule[] = [];
      for (const mod of tree.modules) {
        const allModuleTopics = topicsByModule.get(mod.id) ?? [];
        const { core, all } = countProgress(allModuleTopics);
        const dw = doneWhenByModule.get(mod.id);

        const sections: SyllabusSection[] = [];
        for (const section of sectionsByModule.get(mod.id) ?? []) {
          const matchedTopics = allModuleTopics
            .filter((topic) => topic.sectionId === section.id)
            .filter((topic) => (query.tier ? topic.tier === query.tier : true))
            .filter((topic) => (query.status ? topic.status === query.status : true))
            .map(({ id, slug, title, tier, status }) => ({ id, slug, title, tier, status }));

          if (matchedTopics.length > 0) {
            sections.push({
              id: section.id,
              number: section.number,
              title: section.title,
              topics: matchedTopics,
            });
          }
        }

        // When filtering, hide modules that have zero matching topics.
        if (hasFilter && sections.length === 0) continue;

        modules.push({
          id: mod.id,
          number: mod.number,
          title: mod.title,
          core,
          all,
          doneWhen: { done: dw?.done ?? 0, total: dw?.total ?? 0 },
          sections,
        });
      }

      return { modules };
    },

    async getModule(userId: string, moduleId: string): Promise<ModuleDetail> {
      const [mod, timezone] = await Promise.all([
        repository.findModule(userId, moduleId),
        repository.findTimezone(userId),
      ]);
      if (!mod) throw new NotFoundError("Module not found");
      if (timezone === undefined) throw new NotFoundError("User not found. Run pnpm db:seed.");

      const [moduleTopics, rawItems] = await Promise.all([
        repository.listModuleTopics(userId, moduleId),
        repository.listModuleDoneWhen(userId, moduleId),
      ]);
      const { core, all } = countProgress(moduleTopics);
      const doneWhenItems: DoneWhenItem[] = rawItems.map((item) => ({
        id: item.id,
        slug: item.slug,
        text: item.text,
        passedAt: item.passedAt ? item.passedAt.toISOString() : null,
        passedOn: item.passedAt ? calendarDay(item.passedAt, timezone) : null,
      }));

      return {
        id: mod.id,
        number: mod.number,
        title: mod.title,
        core,
        all,
        doneWhenItems,
      };
    },

    async setDoneWhenCheck(
      userId: string,
      itemId: string,
      input: SetDoneWhenCheck,
    ): Promise<DoneWhenCheckResponse> {
      const [item, timezone] = await Promise.all([
        repository.findActiveDoneWhenItem(itemId),
        repository.findTimezone(userId),
      ]);
      if (!item) throw new NotFoundError("Checklist item not found");
      if (timezone === undefined) throw new NotFoundError("User not found. Run pnpm db:seed.");

      const passedAt = await repository.setDoneWhenCheck(userId, itemId, input.passed, now());
      return {
        itemId,
        passedAt: passedAt ? passedAt.toISOString() : null,
        passedOn: passedAt ? calendarDay(passedAt, timezone) : null,
      };
    },

    async getTopic(userId: string, topicId: string): Promise<TopicDetail> {
      const [topic, timezone] = await Promise.all([
        repository.findActiveTopic(userId, topicId),
        repository.findTimezone(userId),
      ]);
      if (!topic) throw new NotFoundError("Topic not found");
      if (timezone === undefined) throw new NotFoundError("User not found. Run pnpm db:seed.");

      const [rawNote, rawSessions, problems] = await Promise.all([
        repository.findTopicNote(userId, topicId),
        repository.listTopicSessions(userId, topicId),
        repository.listTopicProblems(userId, topicId),
      ]);

      const sessions: StudySessionItem[] = rawSessions.map((row) => {
        const { date, time } = utcToZonedParts(row.startedAt, timezone);
        const minutes = Math.round((row.endedAt.getTime() - row.startedAt.getTime()) / 60_000);
        return {
          id: row.id,
          topicId: row.topicId,
          topicTitle: row.topicTitle,
          sectionNumber: row.sectionNumber,
          startedAt: row.startedAt.toISOString(),
          endedAt: row.endedAt.toISOString(),
          minutes,
          localDate: date,
          localStartTime: time,
          note: row.note,
        };
      });

      const totalStudyMinutes = sessions.reduce((sum, s) => sum + s.minutes, 0);

      return {
        ...topic,
        note: rawNote
          ? { bodyMd: rawNote.bodyMd, updatedAt: rawNote.updatedAt.toISOString() }
          : null,
        totalStudyMinutes,
        sessions,
        problems,
      };
    },

    async updateTopicStatus(
      userId: string,
      topicId: string,
      status: TopicStatus,
    ): Promise<TopicProgressResponse> {
      const topic = await repository.findActiveTopic(userId, topicId);
      if (!topic) throw new NotFoundError("Topic not found");
      await repository.setTopicStatus(userId, topicId, status);
      return { topicId, status };
    },

    async saveTopicNote(
      userId: string,
      topicId: string,
      input: SaveTopicNote,
    ): Promise<SaveTopicNoteResponse> {
      const topic = await repository.findActiveTopic(userId, topicId);
      if (!topic) throw new NotFoundError("Topic not found");
      const saved = await repository.upsertTopicNote(userId, topicId, input.bodyMd, now());
      return {
        topicId,
        note: saved ? { bodyMd: saved.bodyMd, updatedAt: saved.updatedAt.toISOString() } : null,
      };
    },
  };
}

export type SyllabusService = ReturnType<typeof createSyllabusService>;
