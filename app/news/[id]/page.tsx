import ArticlePageClient from "@/app/articles/[id]/ArticlePageClient";

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ArticlePageClient id={id} backHref="/news" resource="news" />;
}
