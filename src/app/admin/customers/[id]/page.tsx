import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "../../../../lib/db";
import { act, box, button, field } from "../../../../lib/action";
import { requirePermission } from "../../../../lib/guard";
async function save(f: FormData) {
  "use server";
  const id = field(f, "id");
  await act("crm.view", `/admin/customers/${encodeURIComponent(id)}`, () => db.customer.update({ where: { id }, data: { name: field(f, "name").trim() || "Customer", group: field(f, "group"), note: field(f, "note").slice(0, 500) } }));
}
export default async function Customer({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("crm.view");
  const c = await db.customer.findUnique({ where: { id: (await params).id } });
  if (!c) notFound();
  const [orders, sales] = await Promise.all([db.order.findMany({ where: { phone: c.phone } }), db.posSale.findMany({ where: { phone: c.phone } })]);
  const bought = [...orders.filter((o) => o.status === "DELIVERED"), ...sales];
  return (
    <main className="mx-auto max-w-2xl p-6">
      <Link href="/admin/customers" className="underline">Back to customers</Link>
      <h1 className="my-4 text-2xl font-semibold">{c.name}, {c.phone}</h1>
      <p>Total purchase: ৳ {bought.reduce((s, x) => s + Number(x.total), 0).toFixed(2)} ({bought.length > 1 ? "returning" : "new"} customer)</p>
      <form action={save} className="my-4 grid gap-2"><input type="hidden" name="id" value={c.id} /><input name="name" defaultValue={c.name} className={box} /><select name="group" defaultValue={c.group} className={box}><option>REGULAR</option><option>VIP</option><option>WHOLESALE</option></select><textarea name="note" defaultValue={c.note} placeholder="Note" className={box} /><button className={button}>Save</button></form>
      {orders.map((o) => <p key={o.id} className="border-t border-slate-300 py-1">Online ORD-{o.number}: ৳ {o.total.toString()}, {o.status}{o.address && `, ${o.address}`}</p>)}
      {sales.map((s) => <p key={s.id} className="border-t border-slate-300 py-1">Shop POS-{s.number}: ৳ {s.total.toString()}</p>)}
    </main>
  );
}
