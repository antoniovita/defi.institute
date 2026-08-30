import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/currentUser";
import { getPrisma } from "@/lib/prisma";

function unauth() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

// POST /api/articles/[id]/like
export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return unauth();

  const { id: articleId } = await params;
  const prisma = getPrisma();

  const exists = await prisma.article.findUnique({ where: { id: articleId }, select: { id: true } });
  if (!exists) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.articleLike.upsert({
    where: { userId_articleId: { userId: user.id, articleId } },
    create: { userId: user.id, articleId },
    update: {},
  });

  return NextResponse.json({ ok: true });
}

// DELETE /api/articles/[id]/like
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return unauth();

  const { id: articleId } = await params;
  const prisma = getPrisma();

  await prisma.articleLike.deleteMany({ where: { userId: user.id, articleId } });

  return NextResponse.json({ ok: true });
}
