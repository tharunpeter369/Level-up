import type { FastifyServerOptions } from "fastify";
import { buildApp } from "./app.ts";
import { loadConfig } from "./config.ts";
import { createDb } from "./db/client.ts";
import { createDashboardRepository } from "./modules/dashboard/dashboard.repository.ts";
import { createDashboardService } from "./modules/dashboard/dashboard.service.ts";
import { pingDatabase } from "./modules/health/health.repository.ts";
import { createProblemsRepository } from "./modules/problems/problems.repository.ts";
import { createProblemsService } from "./modules/problems/problems.service.ts";
import { createStudySessionsRepository } from "./modules/study-sessions/study-sessions.repository.ts";
import { createStudySessionsService } from "./modules/study-sessions/study-sessions.service.ts";
import { createSyllabusRepository } from "./modules/syllabus/syllabus.repository.ts";
import { createSyllabusService } from "./modules/syllabus/syllabus.service.ts";
import { SINGLE_USER_ID } from "./modules/users/single-user.ts";
import { findUserById } from "./modules/users/users.repository.ts";

const config = loadConfig();

const logger: FastifyServerOptions["logger"] =
  config.NODE_ENV === "development"
    ? { level: config.LOG_LEVEL, transport: { target: "pino-pretty" } }
    : { level: config.LOG_LEVEL };

const { db, pool } = createDb(config.DATABASE_URL, {
  // `app` is defined below; this only runs later, when a pooled connection dies.
  onIdleClientError: (error) => {
    app.log.warn({ err: error }, "Idle database connection error");
  },
});
const app = await buildApp({
  checkDatabase: () => pingDatabase(db),
  logger,
  apiSecret: config.API_SECRET,
  problemsService: createProblemsService(createProblemsRepository(db), () => new Date()),
  studySessionsService: createStudySessionsService(
    createStudySessionsRepository(db),
    () => new Date(),
  ),
  syllabusService: createSyllabusService(createSyllabusRepository(db), () => new Date()),
  dashboardService: createDashboardService(createDashboardRepository(db), () => new Date()),
});

// Runs during app.close(): release database connections before the process exits.
app.addHook("onClose", async () => {
  await pool.end();
});

// Graceful shutdown: stop accepting requests, let in-flight ones finish, close the pool.
async function shutdown(signal: NodeJS.Signals): Promise<void> {
  app.log.info({ signal }, "Shutting down");
  try {
    await app.close();
  } catch (error) {
    app.log.error(error, "Error during shutdown");
    process.exitCode = 1;
  }
}

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.once(signal, () => void shutdown(signal));
}

try {
  await app.listen({ host: config.API_HOST, port: config.API_PORT });
  await warnIfNotSeeded();
} catch (error) {
  app.log.error(error, "Failed to start server");
  await pool.end();
  process.exitCode = 1;
}

/**
 * Single-user mode needs its user row (SU-1). Runs only once the server is up, and warns rather
 * than crashes: /health and /health/ready must keep working when the DB is down or not seeded.
 */
async function warnIfNotSeeded(): Promise<void> {
  try {
    if (!(await findUserById(db, SINGLE_USER_ID))) {
      app.log.warn("No user in the database yet. Run `pnpm db:migrate` and `pnpm db:seed`.");
    }
  } catch (error) {
    app.log.warn({ err: error }, "Couldn't check for the single user (is the database running?)");
  }
}
