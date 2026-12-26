import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "../../../../lib/db";
import { requirePermission } from "../../../../lib/guard";
export default async function Receipt({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("pos.use");
  const s = await db.posSale.findUnique({ where: { id: (await params).id }, include: { items: true } });
  if (!s) notFound();
  return (
    <main className="mx-auto max-w-xs p-4 text-sm">
      <h1 className="text-lg font-semibold">Receipt POS-{s.number}</h1>
      <p>{s.createdAt.toLocaleString("en-GB", { timeZone: "Asia/Dhaka" })}</p>
      {s.items.map((i) => <p key={i.id} className="border-t border-slate-300 py-1">{i.name} ({i.sku}) {i.qty} × ৳ {i.unitPrice.toString()}</p>)}
      <p className="mt-2">Subtotal ৳ {s.subtotal.toString()}, discount ৳ {s.discount.toString()}</p>
      <p className="text-lg">Total ৳ {s.total.toString()} ({s.method} {s.txnId})</p>
      <p className="mt-4 print:hidden">Print with Ctrl + P. <Link href="/pos" className="underline">New sale</Link></p>
    </main>
  );
}
