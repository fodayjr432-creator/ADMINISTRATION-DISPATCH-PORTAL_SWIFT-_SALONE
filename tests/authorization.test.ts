import { describe, expect, it } from "vitest";

import { isRoleAllowedForPath } from "@/components/app/nav-config";

describe("role-based frontend route visibility", () => {
  it("limits executive-only routes to backend-verified executives", () => {
    expect(isRoleAllowedForPath("/dashboard", "executive")).toBe(true);
    expect(isRoleAllowedForPath("/dashboard", "central")).toBe(false);
    expect(isRoleAllowedForPath("/audit", "finance")).toBe(false);
  });

  it("allows roles listed by the shared contract", () => {
    expect(isRoleAllowedForPath("/bookings", "central")).toBe(true);
    expect(isRoleAllowedForPath("/finance", "finance")).toBe(true);
    expect(isRoleAllowedForPath("/staff", "staff")).toBe(true);
  });
});
