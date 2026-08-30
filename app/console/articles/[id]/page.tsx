import { redirect, notFound } from "next/navigation";

import { getCurrentUser } from "@/lib/currentUser";
import ArticleEditorClient from "./ArticleEditorClient";

export default async function ArticleEditorPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/console/articles");
  if (user.role !== "ADMIN") notFound();

  return <ArticleEditorClient />;
}
