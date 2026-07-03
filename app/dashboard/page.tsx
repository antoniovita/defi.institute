import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/currentUser";
import { DashboardClient } from "./DashboardClient";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard");

  return <DashboardClient username={user.username} />;
}
