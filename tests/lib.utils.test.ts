import { describe, expect, it } from "vitest";

import { formatDate, initials } from "@/lib/utils";

describe("initials", () => {
  it("derives initials from full name", () => {
    expect(initials("Ada Lovelace")).toBe("AL");
  });

  it("derives initial from email local part when no name", () => {
    expect(initials(null, "ada@example.com")).toBe("A");
  });

  it("falls back to Staff initial", () => {
    expect(initials(null, undefined)).toBe("S");
  });
});

describe("formatDate", () => {
  it("formats a date string", () => {
    expect(formatDate("2026-12-30T11:00:00Z")).toContain("30");
  });

  it("returns dash for null", () => {
    expect(formatDate(null)).toBe("—");
  });
});
