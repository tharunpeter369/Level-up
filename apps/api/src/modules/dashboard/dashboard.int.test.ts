// Dashboard endpoint against real Postgres (spec DASH-1 to DASH-7, Issue #22).
// Note: the 4 SQL analytics queries are in Learning Mode; flip each `.todo` test below
// to an active `it(...)` test as you implement its query in `dashboard.repository.ts`.
import { DashboardResponseSchema } from "@skillforge/shared";
import { PostgreSqlContainer, type StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../../app.ts";
import { createDb, type Db } from "../../db/client.ts";
import { runMigrations } from "../../db/migrate.ts";
import { users } from "../../db/schema.ts";
import { SINGLE_USER_ID } from "../users/single-user.ts";
import { createDashboardRepository } from "./dashboard.repository.ts";
import { createDashboardService } from "./dashboard.service.ts";

const NOW = new Date("2026-12-26T20:00:00.000Z");

describe("dashboard endpoint (real Postgres via Testcontainers)", () => {
  let container: StartedPostgreSqlContainer | undefined;
  let db: Db;
  let closePool: (() => Promise<void>) | undefined;
  let app: Awaited<ReturnType<typeof buildApp>> | undefined;

  beforeAll(async () => {
    container = await new PostgreSqlContainer("pgvector/pgvector:pg18").start();
    await runMigrations(container.getConnectionUri());
    const created = createDb(container.getConnectionUri());
    db = created.db;
    closePool = () => created.pool.end();

    await db.insert(users).values({
      id: SINGLE_USER_ID,
      name: "Author",
      timezone: "Asia/Kolkata",
    });

    app = await buildApp({
      checkDatabase: () => Promise.resolve(),
      dashboardService: createDashboardService(createDashboardRepository(db), () => NOW),
    });
  }, 60_000);

  afterAll(async () => {
    await app?.close();
    await closePool?.();
    await container?.stop();
  });

  it("returns a valid empty DashboardResponse matching the shared Zod schema", async () => {
    if (!app) throw new Error("App not ready");
    const response = await app.inject({ method: "GET", url: "/me/dashboard" });

    expect(response.statusCode).toBe(200);
    const body = DashboardResponseSchema.parse(response.json());
    expect(body.timezone).toBe("Asia/Kolkata");
    expect(body.today).toBe("2026-12-27");
    expect(body.weeklyStudy).toHaveLength(5);
    expect(body.modules).toEqual([]);
    expect(body.patterns).toEqual([]);
    expect(body.recentActivity).toEqual([]);
  });

  it.todo("DASH-2: counts core and total done topics per module, ignoring archived topics");
  it.todo("DASH-3: includes 0-count Module 2.2 patterns and solo-solve counts");
  it.todo("DASH-4: buckets finished sessions by Monday week in the user's timezone");
  it.todo("DASH-5: merges and caps the last 10 problems and sessions newest-first");
  it.todo("SU-3: never leaks another user's progress, problems, or study sessions");
});
