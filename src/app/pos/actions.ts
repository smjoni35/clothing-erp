"use server";
import { redirect } from "next/navigation";
import { requirePermission } from "../../lib/guard";
import { sell, type Sale } from "../../modules/pos/service";
export async function complete(sale: Sale): Promise<{ error: string }> {
  const user = await requirePermission("pos.use");
  let id: string;
  try { id = (await sell(sale, user.id)).id; }
  catch (e) { return { error: e instanceof Error && e.message.length < 60 ? e.message : "Sale not saved. Try again." }; }
  redirect(`/pos/sale/${id}`);
}
