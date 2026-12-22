import { z } from "zod";
import { SINGLE_USER_ID } from "../modules/users/single-user.ts";
import { upsertUser } from "../modules/users/users.repository.ts";
import type { Db } from "./client.ts";

/**
 * True for IANA zone names the runtime knows, e.g. "Asia/Kolkata", "Europe/Berlin", "UTC".
 * Abbreviations are rejected even though Intl accepts some: "IST" is India, Irish *and* Israel
 * Standard Time, so it would silently put days and weeks in the wrong zone.
 */
export function isValidTimeZone(timeZone: string): boolean {
  const looksLikeIana = timeZone === "UTC" || /^[A-Za-z_]+(\/[A-Za-z0-9_+-]+)+$/.test(timeZone);
  if (!looksLikeIana) return false;
  try {
    new Intl.DateTimeFormat("en", { timeZone });
    return true;
  } catch {
    return false;
  }
}

const SeedConfigSchema = z.object({
  DEFAULT_USER_NAME: z.string().trim().min(1),
  DEFAULT_USER_TIMEZONE: z
    .string()
    .refine(isValidTimeZone, { error: "Must be an IANA time zone, e.g. Asia/Kolkata" }),
});

export type SeedConfig = z.infer<typeof SeedConfigSchema>;

export function loadSeedConfig(env: NodeJS.ProcessEnv = process.env): SeedConfig {
  const result = SeedConfigSchema.safeParse(env);
  if (!result.success) {
    throw new Error(`Invalid seed settings in .env:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}

/** SU-1: creates the single user, or updates its name and timezone. Safe to run repeatedly. */
export async function seedSingleUser(db: Db, config: SeedConfig) {
  return upsertUser(db, {
    id: SINGLE_USER_ID,
    name: config.DEFAULT_USER_NAME,
    timezone: config.DEFAULT_USER_TIMEZONE,
  });
}
