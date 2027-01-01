import { describe, expect, it } from "vitest";

import {
  buildSetupPayload,
  isValidIdempotencyKey,
  setupSchema,
  classifySetupStatus,
} from "@/lib/setup";

describe("initial administrator setup", () => {
  it("validates the backend password and confirmation contract", () => {
    const valid = setupSchema.safeParse({
      fullName: "Platform Owner",
      email: "owner@example.com",
      password: "Correct-Horse-2468",
      confirmPassword: "Correct-Horse-2468",
    });
    expect(valid.success).toBe(true);

    const mismatch = setupSchema.safeParse({
      fullName: "Platform Owner",
      email: "owner@example.com",
      password: "Correct-Horse-2468",
      confirmPassword: "Different-Horse-2468",
    });
    expect(mismatch.success).toBe(false);
  });

  it("forwards only the backend setup fields", () => {
    expect(
      buildSetupPayload({
        email: "owner@example.com",
        password: "Correct-Horse-2468",
        password_confirmation: "Correct-Horse-2468",
        full_name: "Platform Owner",
        bootstrap_token: "must-not-be-forwarded",
        role: "executive",
      }),
    ).toEqual({
      email: "owner@example.com",
      password: "Correct-Horse-2468",
      password_confirmation: "Correct-Horse-2468",
      full_name: "Platform Owner",
    });
  });

  it("rejects invalid idempotency keys and accepts a normal key", () => {
    expect(isValidIdempotencyKey("setup-attempt-1")).toBe(true);
    expect(isValidIdempotencyKey(null)).toBe(false);
    expect(isValidIdempotencyKey("")).toBe(false);
    expect(isValidIdempotencyKey("setup\nattempt")).toBe(false);
    expect(isValidIdempotencyKey("x".repeat(161))).toBe(false);
  });

  it("classifies setup-required and setup-completed states", () => {
    expect(classifySetupStatus({ setup_required: true, consistent: true })).toBe("ready");
    expect(classifySetupStatus({ setup_required: false, setup_completed: true })).toBe("completed");
  });

  it("blocks manual review, inconsistency and setup-in-progress states", () => {
    expect(classifySetupStatus({ setup_required: true, setup_in_progress: true })).toBe("in_progress");
    expect(classifySetupStatus({ setup_required: true, manual_review_required: true })).toBe("manual_review");
    expect(classifySetupStatus({ setup_required: true, consistent: false })).toBe("manual_review");
    expect(classifySetupStatus({ setup_required: true, attempt_stale: true })).toBe("manual_review");
  });

  it("does not classify an unknown status as setup-ready", () => {
    expect(classifySetupStatus({})).toBe("unavailable");
  });

  it("treats completed setup as completed even when review fields are inconsistent", () => {
    expect(
      classifySetupStatus({
        setup_completed: true,
        setup_required: false,
        manual_review_required: true,
      }),
    ).toBe("completed");
  });
});
