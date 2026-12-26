import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import Link from "next/link";
import { db } from "../../../lib/db";
import { requirePermission } from "../../../lib/guard";
import { ROLES } from "../../../lib/rbac";
import { createStaff, updateStaff } from "../../../modules/users/service";
async function run(job: (actor: { id: string; role: string }) => Promise<void>) {
  const actor = await requirePermission("users.manage");
  let ok = true;
  try { await job(actor); } catch { ok = false; }
  revalidatePath("/admin/users");
  redirect(ok ? "/admin/users" : "/admin/users?error=1");
}
async function add(f: FormData) {
  "use server";
  const g = (k: string) => String(f.get(k) ?? "");
  await run((a) => createStaff(a, { name: g("name"), email: g("email"), password: g("password"), role: g("role") }));
}
async function save(f: FormData) {
  "use server";
  await run((a) => updateStaff(a, String(f.get("id")), String(f.get("role")), f.get("active") === "on"));
}
const box = "border border-slate-400 p-2";
const Roles = ({ value }: { value: string }) => (
  <select name="role" defaultValue={value} className={box}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select>
);
export default async function Users({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const me = await requirePermission("users.manage");
  const users = await db.user.findMany({ orderBy: { createdAt: "asc" } });
  return (
    <main className="mx-auto max-w-3xl p-6">
      <Link href="/admin" className="underline">Back to dashboard</Link>
      <h1 className="my-4 text-2xl font-semibold">Staff</h1>
      {(await searchParams).error && <p className="mb-3 text-red-700">Not saved. Check the email is new, the password has 10+ characters, and your role allows this.</p>}
      <form action={add} className="mb-8 grid gap-2 sm:grid-cols-2">
        <input name="name" required placeholder="Name" className={box} />
        <input name="email" type="email" required placeholder="Email" className={box} />
        <input name="password" type="password" required minLength={10} placeholder="Password (10+)" className={box} />
        <Roles value="SALES" />
        <button className="bg-indigo-900 p-2 text-white">Add staff</button>
      </form>
      {users.map((u) => (
        <form key={u.id} action={save} className="flex flex-wrap items-center gap-2 border-t border-slate-300 py-3">
          <input type="hidden" name="id" value={u.id} />
          <span className="grow">{u.name} ({u.email})</span>
          <Roles value={u.role} />
          <label><input type="checkbox" name="active" defaultChecked={u.active} /> Active</label>
          <button disabled={u.id === me.id} className="border border-indigo-900 px-3 py-1 disabled:opacity-40">Save</button>
        </form>
      ))}
    </main>
  );
}
