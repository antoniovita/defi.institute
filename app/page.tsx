import { getCurrentUser } from "@/lib/currentUser";
import { HomeClient } from "./HomeClient";
import { DashboardClient } from "./dashboard/DashboardClient";

export default async function Home() {
  const user = await getCurrentUser();
  if (user) return <DashboardClient username={user.username} />;

  return <HomeClient />;
}
