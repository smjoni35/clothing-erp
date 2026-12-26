import Link from "next/link";
import { db } from "../../../lib/db";
import { act, box, button, field } from "../../../lib/action";
import { requirePermission } from "../../../lib/guard";
const PATH = "/admin/suppliers";
async function addSupplier(f: FormData) {
  "use server";
  await act("purchase.manage", PATH, async () => { const name = field(f, "name").trim(); if (!name) throw new Error("Name required"); await db.supplier.create({ data: { name, phone: field(f, "phone").trim() } }); });
}
async function addMaterial(f: FormData) {
  "use server";
  await act("purchase.manage", PATH, async () => { const name = field(f, "name").trim(); if (!name) throw new Error("Name required"); await db.material.create({ data: { name, unit: field(f, "unit") } }); });
}
export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requirePermission("purchase.manage");
  const [suppliers, materials] = await Promise.all([db.supplier.findMany({ include: { purchases: true } }), db.material.findMany()]);
  return (
    <main className="mx-auto max-w-3xl p-6">
      <Link href="/admin" className="underline">Back to dashboard</Link>
      <h1 className="my-4 text-2xl font-semibold">Suppliers</h1>
      <p role="alert" className="text-red-700">{(await searchParams).error}</p>
      <form action={addSupplier} className="mb-4 flex flex-wrap gap-2"><input name="name" required placeholder="Supplier name" className={box} /><input name="phone" placeholder="Phone" className={box} /><button className={button}>Add supplier</button></form>
      {suppliers.map((s) => <p key={s.id} className="border-t border-slate-300 py-1">{s.name} {s.phone}, due ৳ {s.purchases.reduce((t, p) => t + Number(p.total) - Number(p.paid), 0).toFixed(2)}</p>)}
      <h2 className="mb-3 mt-8 text-xl font-semibold">Materials</h2>
      <form action={addMaterial} className="mb-4 flex flex-wrap gap-2"><input name="name" required placeholder="Fabric or accessory" className={box} /><select name="unit" className={box}><option>yard</option><option>meter</option><option>kg</option><option>piece</option></select><button className={button}>Add material</button></form>
      {materials.map((m) => <p key={m.id} className="border-t border-slate-300 py-1">{m.name}: {m.qty.toString()} {m.unit}, average ৳ {m.avgCost.toFixed(2)}</p>)}
    </main>
  );
}
