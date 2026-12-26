import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { db } from "../../../lib/db";
import { readCart, writeCart } from "../../../lib/cart";
async function add(f: FormData) {
  "use server";
  const v = String(f.get("v")), cart = await readCart();
  const q = Math.min(10, (cart.find((l) => l.v === v)?.q ?? 0) + 1);
  await writeCart([...cart.filter((l) => l.v !== v), { v, q }]);
  redirect("/cart");
}
export default async function Product({ params }: { params: Promise<{ id: string }> }) {
  const p = await db.product.findUnique({ where: { id: (await params).id }, include: { images: true, variants: { include: { stock: true } } } });
  if (!p?.active) notFound();
  const ready = p.variants.filter((v) => v.stock.some((s) => s.warehouseId === "main" && s.onHand > s.reserved));
  return (
    <main className="mx-auto max-w-3xl p-6">
      <Link href="/" className="underline">Back to store</Link>
      <h1 className="my-4 text-2xl font-semibold">{p.name}</h1>
      <div className="flex gap-2 overflow-x-auto">{p.images.map((i) => <img key={i.id} src={i.url} alt={p.name} className="w-64" />)}</div>
      <p className="my-3 text-xl">৳ {(p.discountPrice ?? p.price).toString()}</p>
      <p className="mb-4">{p.description}</p>
      {ready.length ? <form action={add} className="grid gap-3">
        <select name="v" className="border border-slate-400 p-2">{ready.map((v) => <option key={v.id} value={v.id}>{v.color}, size {v.size}</option>)}</select>
        <button className="bg-indigo-900 p-3 text-white">Add to cart</button>
      </form> : <p>Out of stock.</p>}
    </main>
  );
}
