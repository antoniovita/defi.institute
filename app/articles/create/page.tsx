import { redirect, notFound } from "next/navigation";

import { getCurrentUser } from "@/lib/currentUser";
import { CreateArticleClient } from "./CreateArticleClient";

export default async function CreateArticlePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/articles/create");
  }

  if (user.role !== "CONTRIBUTOR" && user.role !== "ADMIN") {
    notFound();
  }

  return <CreateArticleClient />;
}
