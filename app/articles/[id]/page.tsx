import ArticlePageClient from "./ArticlePageClient";

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ArticlePageClient id={id} backHref="/articles" />;
}
