import Link from "next/link";
import { randomUUID } from "node:crypto";
import { db } from "../../lib/db";
import { requirePermission } from "../../lib/guard";
import { Terminal } from "./terminal";
export default async function Pos() {
  await requirePermission("pos.use");
  const start = new Date(new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" }) + "T00:00:00+06:00");
  const [variants, today] = await Promise.all([
    db.variant.findMany({ where: { product: { active: true } }, include: { product: true, stock: true }, orderBy: { sku: "asc" } }),
    db.posSale.groupBy({ by: ["method"], where: { createdAt: { gte: start } }, _sum: { total: true }, _count: true }),
  ]);
  const items = variants.map((v) => ({ id: v.id, sku: v.sku, barcode: v.barcode, label: `${v.product.name}, ${v.color}, ${v.size}`, price: Number(v.product.discountPrice ?? v.product.price), stock: v.stock.reduce((s, x) => s + x.onHand - x.reserved, 0) }));
  const token = randomUUID();
  return (
    <main className="mx-auto max-w-xl p-6">
      <Link href="/admin" className="underline">Back to dashboard</Link>
      <h1 className="my-4 text-2xl font-semibold">POS sale</h1>
      <Terminal key={token} items={items} token={token} />
      <h2 className="mb-2 mt-8 text-xl font-semibold">Today</h2>
      {!today.length && <p>No sales yet.</p>}
      {today.map((t) => <p key={t.method}>{t.method}: {t._count} sales, ৳ {t._sum.total?.toString()}</p>)}
    </main>
  );
}
