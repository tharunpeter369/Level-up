// Runs before every request (Next.js "proxy", called "middleware" before version 16).
// No `matcher` on purpose: pages, files and server actions must all pass the password check.
import { NextResponse, type NextRequest } from "next/server";
import { loadConfig } from "./config.ts";
import { checkSiteAccess } from "./lib/site-password.ts";

export function proxy(request: NextRequest) {
  const access = checkSiteAccess(
    request.headers.get("authorization"),
    loadConfig().SITE_PASSWORD,
    process.env.NODE_ENV === "production",
  );
  if (access === "allowed") return NextResponse.next();
  if (access === "not-configured") {
    return new NextResponse("SITE_PASSWORD is not set, so the site is closed.", { status: 503 });
  }
  // This header makes the browser show its password box.
  return new NextResponse("Password needed.", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="SkillForge", charset="UTF-8"' },
  });
}
