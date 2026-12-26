import Link from "next/link";
import { db } from "../../../lib/db";
import { act, box, button, field } from "../../../lib/action";
import { requirePermission } from "../../../lib/guard";
import { createOrder, finishOrder, nextStage, useMaterial } from "../../../modules/production/service";
const PATH = "/admin/production", P = "production.manage";
async function add(f: FormData) { "use server"; await act(P, PATH, () => createOrder(field(f, "variantId"), Number(field(f, "planned")))); }
async function advance(f: FormData) { "use server"; await act(P, PATH, () => nextStage(field(f, "id"), field(f, "from"))); }
async function consume(f: FormData) { "use server"; await act(P, PATH, (user) => useMaterial(field(f, "id"), field(f, "materialId"), field(f, "used"), field(f, "wasted"), user)); }
async function finish(f: FormData) { "use server"; await act(P, PATH, (user) => finishOrder(field(f, "id"), Number(field(f, "good")), Number(field(f, "rejected")), field(f, "other"), user)); }
export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requirePermission(P);
  const [variants, materials, orders] = await Promise.all([db.variant.findMany({ orderBy: { sku: "asc" } }), db.material.findMany(), db.productionOrder.findMany({ include: { variant: true }, orderBy: { createdAt: "desc" }, take: 50 })]);
  return (
    <main className="mx-auto max-w-3xl p-6">
      <Link href="/admin" className="underline">Back to dashboard</Link>
      <h1 className="my-4 text-2xl font-semibold">Production</h1>
      <p role="alert" className="text-red-700">{(await searchParams).error}</p>
      <form action={add} className="mb-8 flex flex-wrap gap-2"><select name="variantId" required className={box}>{variants.map((v) => <option key={v.id} value={v.id}>{v.sku}</option>)}</select><input name="planned" type="number" min="1" required placeholder="Planned pieces" className={box} /><button className={button}>New order</button></form>
      {orders.map((o) => <div key={o.id} className="border-t border-slate-300 py-3">
        <p>{o.variant.sku}: {o.planned} planned, {o.status}. Cost ৳ {o.materialCost.plus(o.otherCost).toString()}{o.status === "DONE" && `, good ${o.good}, rejected ${o.rejected}`}</p>
        {o.status !== "DONE" && <form action={consume} className="my-2 flex flex-wrap gap-2"><input type="hidden" name="id" value={o.id} /><select name="materialId" required className={box}>{materials.map((m) => <option key={m.id} value={m.id}>{m.name}: {m.qty.toString()} {m.unit}</option>)}</select><input name="used" required placeholder="Used" className={box} /><input name="wasted" placeholder="Wasted" className={box} /><button className={box}>Use material</button></form>}
        {!["QC", "DONE"].includes(o.status) && <form action={advance}><input type="hidden" name="id" value={o.id} /><input type="hidden" name="from" value={o.status} /><button className={box}>Move to next stage</button></form>}
        {o.status === "QC" && <form action={finish} className="flex flex-wrap gap-2"><input type="hidden" name="id" value={o.id} /><input name="good" type="number" min="1" required placeholder="Good pieces" className={box} /><input name="rejected" type="number" min="0" required placeholder="Rejected" className={box} /><input name="other" placeholder="Labour and other cost" className={box} /><button className={button}>Finish and add stock</button></form>}
      </div>)}
    </main>
  );
}
