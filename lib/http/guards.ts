import { getCurrentUser } from "@/lib/currentUser";
import { HttpError } from "./responses";

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw new HttpError("Unauthorized", 401);
  return user;
}

export async function requireRole(roles: Array<"ADMIN" | "USER" | "CONTRIBUTOR">) {
  const user = await requireUser();
  if (!roles.includes(user.role)) throw new HttpError("Forbidden", 403);
  return user;
}

/** Admin can act on anything; a contributor may only act on their own content. */
export function assertOwnerOrAdmin(
  user: { id: string; role: string },
  resourceAuthorId: string
) {
  if (user.role === "ADMIN") return;
  if (user.role === "CONTRIBUTOR" && resourceAuthorId === user.id) return;
  throw new HttpError("Forbidden", 403);
}
