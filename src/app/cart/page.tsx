import Link from "next/link";
import { revalidatePath } from "next/cache";
import { db } from "../../lib/db";
import { readCart, writeCart } from "../../lib/cart";
async function change(f: FormData) {
  "use server";
  const v = String(f.get("v")), q = Number(f.get("q"));
  const cart = (await readCart()).map((l) => (l.v === v ? { v, q } : l)).filter((l) => l.q >= 1 && l.q <= 10);
  await writeCart(cart); revalidatePath("/cart");
}
export default async function Cart() {
  const cart = await readCart();
  const variants = await db.variant.findMany({ where: { id: { in: cart.map((l) => l.v) } }, include: { product: true } });
  const rows = cart.flatMap((l) => { const v = variants.find((x) => x.id === l.v); return v ? [{ ...l, v, price: Number(v.product.discountPrice ?? v.product.price) }] : []; });
  return (
    <main className="mx-auto max-w-2xl p-6">
      <Link href="/" className="underline">Continue shopping</Link>
      <h1 className="my-4 text-2xl font-semibold">Cart</h1>
      {!rows.length && <p>Your cart is empty.</p>}
      {rows.map((r) => <form key={r.v.id} action={change} className="flex flex-wrap items-center gap-2 border-t border-slate-300 py-3">
        <input type="hidden" name="v" value={r.v.id} />
        <span className="grow">{r.v.product.name}, {r.v.color}, {r.v.size}: ৳ {r.price} × {r.q}</span>
        <input name="q" type="number" min="0" max="10" defaultValue={r.q} aria-label="Quantity, 0 removes" className="w-16 border border-slate-400 p-1" />
        <button className="underline">Update</button>
      </form>)}
      {rows.length > 0 && <><p className="my-3 text-xl">Subtotal: ৳ {rows.reduce((s, r) => s + r.price * r.q, 0).toFixed(2)}</p><Link href="/checkout" className="block bg-indigo-900 p-3 text-center text-white">Checkout</Link></>}
    </main>
  );
}
