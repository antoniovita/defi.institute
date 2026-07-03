import { redirect, notFound } from "next/navigation";

import { getCurrentUser } from "@/lib/currentUser";
import { CreateArticleClient } from "./CreateArticleClient";

export default async function CreateResearchPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/research/create");
  }

  if (user.role !== "CONTRIBUTOR" && user.role !== "ADMIN") {
    notFound();
  }

  return <CreateArticleClient />;
}
