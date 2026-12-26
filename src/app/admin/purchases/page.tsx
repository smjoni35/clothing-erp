import Link from "next/link";
import { db } from "../../../lib/db";
import { act, box, button, field } from "../../../lib/action";
import { requirePermission } from "../../../lib/guard";
import { can } from "../../../lib/rbac";
import { createPurchase, paySupplier } from "../../../modules/purchasing/service";
const PATH = "/admin/purchases";
async function add(f: FormData) {
  "use server";
  const lines = [0, 1, 2].map((i) => ({ materialId: field(f, `m${i}`), qty: field(f, `q${i}`), price: field(f, `p${i}`) })).filter((l) => l.materialId);
  await act("purchase.manage", PATH, (user) => createPurchase(field(f, "supplierId"), lines, user));
}
async function pay(f: FormData) { "use server"; await act("supplier.pay", PATH, (user) => paySupplier(field(f, "id"), field(f, "amount"), user)); }
export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const me = await requirePermission("purchase.view");
  const [suppliers, materials, purchases] = await Promise.all([db.supplier.findMany(), db.material.findMany(), db.purchase.findMany({ include: { supplier: true, items: { include: { material: true } } }, orderBy: { createdAt: "desc" }, take: 50 })]);
  return (
    <main className="mx-auto max-w-3xl p-6">
      <Link href="/admin" className="underline">Back to dashboard</Link>
      <h1 className="my-4 text-2xl font-semibold">Purchases</h1>
      <p role="alert" className="text-red-700">{(await searchParams).error}</p>
      {can(me.role, "purchase.manage") && <form action={add} className="mb-8 grid gap-2">
        <select name="supplierId" required className={box}>{suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
        {[0, 1, 2].map((i) => <div key={i} className="grid grid-cols-3 gap-2">
          <select name={`m${i}`} className={box}><option value="">Item {i + 1}</option>{materials.map((m) => <option key={m.id} value={m.id}>{m.name} ({m.unit})</option>)}</select>
          <input name={`q${i}`} placeholder="Quantity" className={`${box} min-w-0`} /><input name={`p${i}`} placeholder="Unit price" className={`${box} min-w-0`} />
        </div>)}
        <button className={button}>Save purchase</button>
      </form>}
      {purchases.map((p) => <div key={p.id} className="border-t border-slate-300 py-3">
        <p>{p.createdAt.toLocaleDateString("en-GB", { timeZone: "Asia/Dhaka" })}, {p.supplier.name}: ৳ {p.total.toString()}, due ৳ {p.total.minus(p.paid).toString()}</p>
        <p className="text-sm">{p.items.map((i) => `${i.material.name} ${i.qty} ${i.material.unit}`).join(", ")}</p>
        {can(me.role, "supplier.pay") && p.paid.lt(p.total) && <form action={pay} className="mt-1 flex gap-2"><input type="hidden" name="id" value={p.id} /><input name="amount" required placeholder="Amount" className={box} /><button className={box}>Pay</button></form>}
      </div>)}
    </main>
  );
}
