import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SetupScreen } from "@/features/auth/setup-screen";

const replace = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
}));

describe("administrator setup screen", () => {
  beforeEach(() => {
    vi.useRealTimers();
    replace.mockReset();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({}), {
          status: 201,
          headers: { "Content-Type": "application/json" },
        }),
      ),
    );
  });

  it("sends the owner-entered bootstrap token to the same-origin proxy", async () => {
    render(<SetupScreen />);

    fireEvent.change(screen.getByLabelText("Full name"), {
      target: { value: "Platform Owner" },
    });
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "owner@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Bootstrap token"), {
      target: { value: "owner-provided-token" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "Correct-Horse-2468" },
    });
    fireEvent.change(screen.getByLabelText("Confirm password"), {
      target: { value: "Correct-Horse-2468" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    await waitFor(() => expect(fetch).toHaveBeenCalledOnce());

    const [url, options] = vi.mocked(fetch).mock.calls[0];
    expect(url).toBe("/api/admin/setup");
    expect(JSON.parse(String(options?.body))).toEqual({
      email: "owner@example.com",
      password: "Correct-Horse-2468",
      password_confirmation: "Correct-Horse-2468",
      full_name: "Platform Owner",
      bootstrap_token: "owner-provided-token",
    });
    expect(new Headers(options?.headers).get("Idempotency-Key")).toBeTruthy();
  });
});
