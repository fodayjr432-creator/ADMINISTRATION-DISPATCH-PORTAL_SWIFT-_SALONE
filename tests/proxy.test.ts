// @vitest-environment node

import { NextRequest, NextResponse } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { createServerClientMock } = vi.hoisted(() => ({
  createServerClientMock: vi.fn(),
}));

vi.mock("@supabase/ssr", () => ({
  createServerClient: (...args: unknown[]) => createServerClientMock(...args),
}));

import { proxy } from "@/proxy";

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://test-project.supabase.co");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "test-anon-key");
  createServerClientMock.mockReset();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("Next.js proxy route protection", () => {
  it("redirects unauthenticated protected pages and preserves the requested URL", async () => {
    createServerClientMock.mockReturnValue({
      auth: {
        getSession: async () => ({ data: { session: null } }),
      },
    });

    const response = await proxy(
      new NextRequest("http://localhost:3000/dashboard?range=week"),
    );

    expect(response).toBeInstanceOf(NextResponse);
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "http://localhost:3000/login?next=%2Fdashboard%3Frange%3Dweek",
    );
  });

  it.each(["/", "/setup", "/login", "/api/admin/setup"])(
    "keeps public route %s accessible without a session",
    async (path) => {
      createServerClientMock.mockReturnValue({
        auth: {
          getSession: async () => ({ data: { session: null } }),
        },
      });

      const response = await proxy(new NextRequest(`http://localhost:3000${path}`));

      expect(response.status).toBe(200);
      expect(response.headers.has("location")).toBe(false);
    },
  );

  it("preserves refreshed Supabase cookies on authenticated responses", async () => {
    createServerClientMock.mockImplementation(
      (
        _url: string,
        _anonKey: string,
        options: {
          cookies: {
            setAll: (
              cookies: Array<{
                name: string;
                value: string;
                options: { path: string; httpOnly: boolean };
              }>,
            ) => void;
          };
        },
      ) => ({
        auth: {
          getSession: async () => {
            options.cookies.setAll([
              {
                name: "sb-session",
                value: "refreshed",
                options: { path: "/", httpOnly: true },
              },
            ]);
            return { data: { session: { user: { id: "test-user" } } } };
          },
        },
      }),
    );

    const response = await proxy(
      new NextRequest("http://localhost:3000/dashboard"),
    );

    expect(response.status).toBe(200);
    expect(response.cookies.get("sb-session")).toMatchObject({
      name: "sb-session",
      value: "refreshed",
    });
  });
});
