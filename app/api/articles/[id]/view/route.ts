import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rateLimit";

function clientIp(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const rl = checkRateLimit(`view:article:${id}:${clientIp(req)}`, {
      limit: 1,
      windowMs: 60_000,
    });
    if (!rl.allowed) return NextResponse.json({ ok: true }, { status: 200 });

    const prisma = getPrisma();

    const exists = await prisma.article.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!exists) return NextResponse.json({ error: "Not found" }, { status: 404 });

    await prisma.article.update({
      where: { id },
      data: { views: { increment: 1 } },
    });

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
