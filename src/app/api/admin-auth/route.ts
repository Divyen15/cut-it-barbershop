import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const { password } = (await request.json()) as { password?: string };
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminPassword) {
    return NextResponse.json(
      { ok: false, message: "Admin password is not configured." },
      { status: 500 }
    );
  }

  if (!password || password !== adminPassword) {
    return NextResponse.json(
      { ok: false, message: "Incorrect password." },
      { status: 401 }
    );
  }

  const response = NextResponse.json({ ok: true }, { status: 200 });

  response.headers.append(
    "Set-Cookie",
    "admin_auth=1; HttpOnly; Path=/; Max-Age=86400; SameSite=Lax"
  );

  return response;
}

