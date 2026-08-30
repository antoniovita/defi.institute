import { redirect, notFound } from "next/navigation";

import { getCurrentUser } from "@/lib/currentUser";
import { ConsoleContentList } from "@/components/console/ConsoleContentList";

export default async function ConsoleNewsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/console/news");
  if (user.role !== "ADMIN") notFound();

  return <ConsoleContentList resource="news" />;
}
