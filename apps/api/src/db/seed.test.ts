import { describe, expect, it } from "vitest";
import { isValidTimeZone, loadSeedConfig } from "./seed.ts";

describe("isValidTimeZone", () => {
  it("accepts IANA zone names", () => {
    for (const zone of ["Asia/Kolkata", "Europe/Berlin", "America/New_York", "UTC"]) {
      expect(isValidTimeZone(zone), zone).toBe(true);
    }
  });

  it("rejects anything else", () => {
    // "IST" is accepted by Intl (as India) but is ambiguous: India, Irish or Israel time.
    for (const zone of ["IST", "EST", "India", "Asia/Mumbaii", "", "../etc/passwd"]) {
      expect(isValidTimeZone(zone), zone).toBe(false);
    }
  });
});

describe("loadSeedConfig", () => {
  it("reads name and timezone, trimming the name", () => {
    expect(
      loadSeedConfig({ DEFAULT_USER_NAME: "  Tharun ", DEFAULT_USER_TIMEZONE: "Asia/Kolkata" }),
    ).toEqual({ DEFAULT_USER_NAME: "Tharun", DEFAULT_USER_TIMEZONE: "Asia/Kolkata" });
  });

  it("explains a missing or invalid setting", () => {
    expect(() => loadSeedConfig({})).toThrow(/DEFAULT_USER_NAME/);
    expect(() => loadSeedConfig({ DEFAULT_USER_NAME: "A", DEFAULT_USER_TIMEZONE: "IST" })).toThrow(
      /IANA time zone/,
    );
  });
});
