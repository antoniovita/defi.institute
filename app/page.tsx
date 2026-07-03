import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/currentUser";
import { HomeClient } from "./HomeClient";

export default async function Home() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return <HomeClient />;
}
