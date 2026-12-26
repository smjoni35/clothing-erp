import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "../../../../lib/db";
import { act, box, field } from "../../../../lib/action";
import { requirePermission } from "../../../../lib/guard";
import { NEXT, orderNo, setStatus } from "../../../../modules/orders/service";
async function move(f: FormData) {
  "use server";
  const id = field(f, "id");
  await act("order.manage", `/admin/orders/${encodeURIComponent(id)}`, (user) => setStatus(id, field(f, "from"), field(f, "to"), user));
}
export default async function Order({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  await requirePermission("order.manage");
  const o = await db.order.findUnique({ where: { id: (await params).id }, include: { items: true } });
  if (!o) notFound();
  return (
    <main className="mx-auto max-w-2xl p-6">
      <Link href="/admin/orders" className="underline print:hidden">Back to orders</Link>
      <h1 className="my-4 text-2xl font-semibold">Invoice {orderNo(o.number)}</h1>
      <p>{o.name}, {o.phone}</p><p className="mb-4">{o.address}</p>
      {o.items.map((i) => <p key={i.id} className="border-t border-slate-300 py-1">{i.name} ({i.sku}) {i.qty} × ৳ {i.unitPrice.toString()}</p>)}
      <p className="mt-3">Delivery: ৳ {o.shipping.toString()}</p><p className="text-xl">Total (COD): ৳ {o.total.toString()}</p>
      <p className="mt-4">Status: {o.status}</p>
      <p role="alert" className="text-red-700">{(await searchParams).error}</p>
      <div className="mt-2 flex gap-2 print:hidden">{(NEXT[o.status] ?? []).map((to) => <form key={to} action={move}><input type="hidden" name="id" value={o.id} /><input type="hidden" name="from" value={o.status} /><input type="hidden" name="to" value={to} /><button className={box}>Mark {to}</button></form>)}</div>
      <p className="mt-4 text-sm print:hidden">Print with Ctrl + P.</p>
    </main>
  );
}
