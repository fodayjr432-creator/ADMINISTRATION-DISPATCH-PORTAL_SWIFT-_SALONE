import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { POST } from "@/app/api/admin/setup/route";

const setupInput = {
  email: "owner@example.com",
  password: "A-Long-Password-123",
  password_confirmation: "A-Long-Password-123",
  full_name: "Platform Owner",
  bootstrap_token: "test-bootstrap-token",
  role: "executive",
};

function makeRequest(
  input: Record<string, unknown> = setupInput,
  idempotencyKey = "setup-attempt-1",
) {
  return new NextRequest("http://localhost/api/admin/setup", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify(input),
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("administrator setup proxy", () => {
  it("forwards approved fields, bootstrap header and stable idempotency key", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ idempotent_replay: false }), {
        status: 201,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(makeRequest());
    const [url, options] = fetchMock.mock.calls[0] as [
      string,
      RequestInit,
    ];
    const headers = new Headers(options.headers);
    const forwarded = JSON.parse(String(options.body)) as Record<string, unknown>;

    expect(response.status).toBe(201);
    expect(url).toBe("http://127.0.0.1:8000/api/v1/admin/setup/initial-administrator/");
    expect(headers.get("X-Bootstrap-Token")).toBe("test-bootstrap-token");
    expect(headers.get("Idempotency-Key")).toBe("setup-attempt-1");
    expect(forwarded).toEqual({
      email: setupInput.email,
      password: setupInput.password,
      password_confirmation: setupInput.password_confirmation,
      full_name: setupInput.full_name,
    });
    expect(JSON.stringify(forwarded)).not.toContain("test-bootstrap-token");
  });

  it("rejects missing bootstrap tokens and invalid idempotency keys before contacting the backend", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const missingToken = await POST(
      makeRequest({ ...setupInput, bootstrap_token: "" }),
    );
    const invalidKey = await POST(makeRequest(setupInput, "bad\nkey"));

    expect(missingToken.status).toBe(400);
    expect(invalidKey.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
