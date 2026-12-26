import Link from "next/link";
import { db } from "../../../lib/db";
import { act, box, button, field } from "../../../lib/action";
import { requirePermission } from "../../../lib/guard";
import { adjustStock } from "../../../modules/inventory/service";
async function adjust(f: FormData) {
  "use server";
  await act("stock.manage", "/admin/stock", (userId) => {
    const reason = field(f, "reason").trim();
    if (!reason) throw new Error("Reason required");
    return adjustStock("main", field(f, "variantId"), Number(field(f, "quantity")), reason, userId);
  });
}
export default async function Stock({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requirePermission("stock.manage");
  const [variants, moves, users] = await Promise.all([
    db.variant.findMany({ include: { product: true, stock: true }, orderBy: { sku: "asc" } }),
    db.stockMovement.findMany({ include: { variant: true }, orderBy: { createdAt: "desc" }, take: 30 }),
    db.user.findMany({ select: { id: true, name: true } }),
  ]);
  const who = new Map(users.map((u) => [u.id, u.name]));
  return (
    <main className="mx-auto max-w-3xl p-6">
      <Link href="/admin" className="underline">Back to dashboard</Link>
      <h1 className="my-4 text-2xl font-semibold">Stock</h1>
      <p role="alert" className="text-red-700">{(await searchParams).error}</p>
      <form action={adjust} className="mb-8 grid gap-2">
        <select name="variantId" required className={box}>{variants.map((v) => <option key={v.id} value={v.id}>{v.sku}</option>)}</select>
        <input name="quantity" type="number" step="1" required placeholder="+10 stock in, -2 stock out" className={box} />
        <input name="reason" required placeholder="Reason" className={box} />
        <button className={button}>Save stock change</button>
      </form>
      {variants.map((v) => {
        const n = v.stock.reduce((s, x) => s + x.onHand - x.reserved, 0);
        return <p key={v.id} className={`border-t border-slate-300 py-1 ${n <= 5 ? "text-red-700" : ""}`}>{v.product.name}, {v.color}, {v.size}: {n}{n <= 5 ? " (low)" : ""}</p>;
      })}
      <h2 className="mb-2 mt-8 text-xl font-semibold">Recent changes</h2>
      {moves.map((m) => <p key={m.id} className="text-sm">{m.createdAt.toLocaleString("en-GB", { timeZone: "Asia/Dhaka" })}: {m.variant.sku} {m.quantity > 0 ? "+" : ""}{m.quantity}, {m.reason} ({who.get(m.actorId ?? "") ?? "system"})</p>)}
    </main>
  );
}
