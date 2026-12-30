import { z } from "zod";

// Server-side settings for the web app, validated once. Never expose these to the browser:
// only variables prefixed NEXT_PUBLIC_ are embedded in client bundles.
const ConfigSchema = z.object({
  /** Where the Next.js server reaches the Fastify API (server-to-server). */
  API_URL: z.url().default("http://127.0.0.1:3001"),
  /** The same value as in the API; sent with every request to it (spec REL-2). */
  API_SECRET: z.string().min(32).optional(),
  /** Password for the whole site (spec REL-1). Without it, production stays closed. */
  SITE_PASSWORD: z.string().min(16).optional(),
});

export type WebConfig = z.infer<typeof ConfigSchema>;

export function loadConfig(env: NodeJS.ProcessEnv = process.env): WebConfig {
  const result = ConfigSchema.safeParse(env);
  if (!result.success) {
    throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}
