import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";
import { db } from "./db";
import { can, type Permission } from "./rbac";
// Call in every admin page and server action.
export async function requirePermission(p: Permission) {
  const s = await auth.api.getSession({ headers: await headers() });
  const user = s && (await db.user.findUnique({ where: { id: s.user.id } }));
  if (!user || !user.active) redirect("/login");
  if (!can(user.role, p)) redirect("/admin?denied=1");
  return user;
}
