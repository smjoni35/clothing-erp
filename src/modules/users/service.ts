import { hashPassword } from "better-auth/crypto";
import { db } from "../../lib/db";
import { ROLES } from "../../lib/rbac";
type Actor = { id: string; role: string };
function check(actor: Actor, ...roles: string[]) {
  if (!["SUPER_ADMIN", "ADMIN"].includes(actor.role)) throw new Error("Forbidden");
  if (roles.includes("SUPER_ADMIN") && actor.role !== "SUPER_ADMIN") throw new Error("Forbidden");
  if (roles.some((r) => !(ROLES as readonly string[]).includes(r))) throw new Error("Invalid role");
}
export async function createStaff(actor: Actor, i: { name: string; email: string; password: string; role: string }) {
  check(actor, i.role);
  const email = i.email.trim().toLowerCase();
  if (!i.name.trim() || !email.includes("@") || i.password.length < 10) throw new Error("Invalid input");
  const id = crypto.randomUUID();
  await db.$transaction([
    db.user.create({ data: { id, name: i.name.trim(), email, role: i.role, accounts: { create: { id: crypto.randomUUID(), accountId: id, providerId: "credential", password: await hashPassword(i.password) } } } }),
    db.auditLog.create({ data: { actorId: actor.id, action: `user.create:${i.role}`, target: id } }),
  ]);
}
export async function updateStaff(actor: Actor, id: string, role: string, active: boolean) {
  if (actor.id === id) throw new Error("You cannot change your own access");
  const old = await db.user.findUniqueOrThrow({ where: { id } });
  check(actor, role, old.role);
  await db.$transaction([
    db.user.update({ where: { id }, data: { role, active } }),
    db.session.deleteMany({ where: { userId: id } }),
    db.auditLog.create({ data: { actorId: actor.id, action: `user.update:${role}:${active}`, target: id } }),
  ]);
}
