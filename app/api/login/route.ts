import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getPrisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import { createSessionToken } from "@/lib/session";
import { readStringFields } from "@/lib/http/parsing";
import { checkRateLimit } from "@/lib/rateLimit";

function clientIp(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

export async function POST(request: Request) {
  const { username, password } = await readStringFields(request, ["username", "password"]);
  if (!username || !password) {
    return NextResponse.json(
      { ok: false, error: "missing_credentials" },
      { status: 400 }
    );
  }

  const ip = clientIp(request);
  const rl = checkRateLimit(`login:${ip}:${username.toLowerCase()}`, {
    limit: 5,
    windowMs: 5 * 60_000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, error: "rate_limited" },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  const prisma = getPrisma();
  const user = await prisma.user.findUnique({
    where: { username },
    select: { id: true, username: true, passwordHash: true, role: true },
  });

  if (!user) {
    return NextResponse.json(
      { ok: false, error: "invalid_credentials" },
      { status: 401 }
    );
  }

  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) {
    return NextResponse.json(
      { ok: false, error: "invalid_credentials" },
      { status: 401 }
    );
  }

  const sessionCookieName = process.env.SESSION_COOKIE_NAME ?? "session";
  const ttlSeconds = Number(process.env.SESSION_TTL_SECONDS ?? "604800"); // 7d

  let token: string;
  try {
    token = createSessionToken(
      { id: user.id, username: user.username },
      { ttlSeconds: Number.isFinite(ttlSeconds) ? ttlSeconds : 604800 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "server_misconfigured" },
      { status: 500 }
    );
  }

  const cookieStore = await cookies();
  cookieStore.set({
    name: sessionCookieName,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Number.isFinite(ttlSeconds) ? ttlSeconds : 604800,
  });

  return NextResponse.json({ ok: true }, { status: 200 });
}

