import Link from "next/link";
import { db } from "../../../lib/db";
import { requirePermission } from "../../../lib/guard";
import { orderNo } from "../../../modules/orders/service";
export default async function Orders() {
  await requirePermission("order.manage");
  const orders = await db.order.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  return (
    <main className="mx-auto max-w-3xl p-6">
      <Link href="/admin" className="underline">Back to dashboard</Link>
      <h1 className="my-4 text-2xl font-semibold">Orders</h1>
      {!orders.length && <p>No orders yet.</p>}
      {orders.map((o) => <Link key={o.id} href={`/admin/orders/${o.id}`} className="block border-t border-slate-300 py-3">{orderNo(o.number)}, {o.name}, ৳ {o.total.toString()}, {o.status}</Link>)}
    </main>
  );
}
