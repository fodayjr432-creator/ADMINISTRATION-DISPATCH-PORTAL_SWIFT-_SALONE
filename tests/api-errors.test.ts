import { describe, expect, it } from "vitest";

import { ApiError } from "@/lib/api/client";
import { classifyApiError } from "@/lib/api/errors";

describe("API error classification", () => {
  it.each([
    [401, "signed_out"],
    [403, "forbidden"],
    [429, "rate_limited"],
    [503, "server_error"],
    [400, "request_error"],
    [0, "network_error"],
  ] as const)("classifies HTTP %s as %s", (status, expected) => {
    expect(
      classifyApiError(
        new ApiError({ status, code: `HTTP_${status}`, message: "Request failed." }),
      ),
    ).toBe(expected);
  });

  it("classifies non-API errors as network errors", () => {
    expect(classifyApiError(new Error("network down"))).toBe("network_error");
  });
});
