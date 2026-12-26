import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requirePermission } from "./guard";
import type { Permission } from "./rbac";
// Permission check, run, then reload the page with ok or the error.
export async function act(p: Permission, path: string, job: (userId: string) => Promise<unknown>) {
  const user = await requirePermission(p);
  let error = "";
  try { await job(user.id); }
  catch (e) {
    const m = e instanceof Error ? e.message : "";
    error = m.length < 60 ? m : "Not saved. Check for a duplicate name or SKU.";
  }
  revalidatePath(path);
  redirect(error ? `${path}?error=${encodeURIComponent(error)}` : path);
}
export const field = (f: FormData, k: string) => String(f.get(k) ?? "");
export const box = "border border-slate-400 p-2";
export const button = "bg-indigo-900 px-4 py-2 text-white";
