import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const backendUrl = process.env.API_BACKEND_URL ?? "http://127.0.0.1:8000";
  const token = process.env.ADMIN_SETUP_BOOTSTRAP_TOKEN;

  if (!token) {
    return NextResponse.json(
      { error: { code: "CONFIG_ERROR", message: "Administrator setup is not configured." } },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: { code: "INVALID_BODY", message: "Invalid request body." } },
      { status: 400 },
    );
  }

  try {
    const response = await fetch(`${backendUrl}/api/v1/admin/setup/initial-administrator/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Bootstrap-Token": token,
      },
      body: JSON.stringify(body),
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
