import { describe, expect, it } from "vitest";
import { checkSiteAccess } from "./site-password.ts";

const PASSWORD = "long:pässword-for-tests";
const basic = (text: string) => `Basic ${Buffer.from(text, "utf8").toString("base64")}`;

describe("checkSiteAccess (spec REL-1)", () => {
  it("accepts the password with any name, including ':' and non-English letters in it", () => {
    expect(checkSiteAccess(basic(`me:${PASSWORD}`), PASSWORD, true)).toBe("allowed");
    expect(checkSiteAccess(basic(`:${PASSWORD}`), PASSWORD, true)).toBe("allowed");
  });

  it.each([
    ["no header", null],
    ["a wrong password", basic("me:wrong")],
    ["an empty password", basic("me:")],
    ["no colon", basic(PASSWORD.replace(":", ""))],
    ["another scheme", `Bearer ${PASSWORD}`],
  ])("asks for the password when there is %s", (_name, header) => {
    expect(checkSiteAccess(header, PASSWORD, true)).toBe("password-needed");
  });

  it("stays closed in production when no password is configured", () => {
    expect(checkSiteAccess(null, undefined, true)).toBe("not-configured");
    expect(checkSiteAccess(basic("me:"), undefined, true)).toBe("not-configured");
  });

  it("is open in development when no password is configured", () => {
    expect(checkSiteAccess(null, undefined, false)).toBe("allowed");
  });
});
