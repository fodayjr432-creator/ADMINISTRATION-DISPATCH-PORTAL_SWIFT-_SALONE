import { NextRequest, NextResponse } from "next/server";

import { buildSetupPayload, isValidIdempotencyKey } from "@/lib/setup";

export async function POST(request: NextRequest) {
  const backendUrl = process.env.API_BACKEND_URL ?? "http://127.0.0.1:8000";

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: { code: "INVALID_BODY", message: "Invalid request body." } },
      { status: 400 },
    );
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { error: { code: "INVALID_BODY", message: "Invalid request body." } },
      { status: 400 },
    );
  }

  const input = body as Record<string, unknown>;
  const bootstrapToken =
    typeof input.bootstrap_token === "string" ? input.bootstrap_token : "";
  const forwardBody = buildSetupPayload(input);

  if (!bootstrapToken.trim()) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "Bootstrap token is required." } },
      { status: 400 },
    );
  }

  if (
    !forwardBody.email ||
    !forwardBody.password ||
    !forwardBody.password_confirmation ||
    !forwardBody.full_name
  ) {
    return NextResponse.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "email, password, full_name and password_confirmation are required.",
        },
      },
      { status: 400 },
    );
  }

  const idempotencyKey = request.headers.get("Idempotency-Key")?.trim() ?? null;
  if (!idempotencyKey) {
    return NextResponse.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "Idempotency-Key is required.",
        },
      },
      { status: 400 },
    );
  }
  if (!isValidIdempotencyKey(idempotencyKey)) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "Invalid Idempotency-Key." } },
      { status: 400 },
    );
  }

  try {
    const response = await fetch(`${backendUrl}/api/v1/admin/setup/initial-administrator/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Bootstrap-Token": bootstrapToken,
        "Idempotency-Key": idempotencyKey,
      },
      body: JSON.stringify(forwardBody),
    });

    const payload = await response.json().catch(() => null);
    return NextResponse.json(payload, { status: response.status });
  } catch {
    return NextResponse.json(
      { error: { code: "BACKEND_UNAVAILABLE", message: "Backend is unavailable." } },
      { status: 502 },
    );
  }
}
