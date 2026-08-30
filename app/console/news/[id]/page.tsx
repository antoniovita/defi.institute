import { redirect, notFound } from "next/navigation";

import { getCurrentUser } from "@/lib/currentUser";
import NewsEditorClient from "./NewsEditorClient";

export default async function NewsEditorPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/console/news");
  if (user.role !== "ADMIN") notFound();

  return <NewsEditorClient />;
}
