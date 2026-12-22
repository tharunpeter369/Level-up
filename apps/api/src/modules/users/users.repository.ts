import { eq } from "drizzle-orm";
import type { Db } from "../../db/client.ts";
import { users } from "../../db/schema.ts";

export interface UserInput {
  id: string;
  name: string;
  timezone: string;
}

/** Creates the user, or updates name and timezone if it already exists (SU-1: idempotent). */
export async function upsertUser(db: Db, input: UserInput) {
  const [user] = await db
    .insert(users)
    .values(input)
    .onConflictDoUpdate({
      target: users.id,
      set: { name: input.name, timezone: input.timezone, updatedAt: new Date() },
    })
    .returning();
  if (!user) throw new Error("Upsert returned no row");
  return user;
}

export async function findUserById(db: Db, id: string) {
  const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return user;
}
