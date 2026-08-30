import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { readStringFields } from "@/lib/http/parsing";
import { requireRole } from "@/lib/http/guards";
import { HttpError } from "@/lib/http/responses";
import { checkRateLimit } from "@/lib/rateLimit";

export async function POST(request: Request) {
  let currentUser: Awaited<ReturnType<typeof requireRole>>;
  try {
    currentUser = await requireRole(["ADMIN"]);
  } catch (err) {
    if (err instanceof HttpError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status });
    }
    throw err;
  }

  const rl = checkRateLimit(`register:${currentUser.id}`, { limit: 10, windowMs: 60_000 });
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, error: "rate_limited" },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  const { username, password, role: rawRole } = await readStringFields(request, [
    "username",
    "password",
    "role",
  ]);
  const role =
    rawRole === "ADMIN" || rawRole === "USER" || rawRole === "CONTRIBUTOR" ? rawRole : undefined;
  if (!username || !password) {
    return NextResponse.json(
      { ok: false, error: "missing_credentials" },
      { status: 400 }
    );
  }

  const passwordHash = await hashPassword(password);

  try {
    const prisma = getPrisma();
    const user = await prisma.user.create({
      data: { username, passwordHash, role: role ?? "USER" },
      select: { id: true, username: true, role: true },
    });
    return NextResponse.json({ ok: true, user }, { status: 201 });
  } catch {
    return NextResponse.json({ ok: false, error: "conflict" }, { status: 409 });
  }
}
