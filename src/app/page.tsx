import { db } from "../lib/db";
export const dynamic = "force-dynamic";
export default async function Home() {
  const products = await db.product.findMany({ where: { active: true }, include: { variants: { include: { stock: true } } }, orderBy: { createdAt: "desc" }, take: 40 });
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="mb-8 border-b-4 border-indigo-900 pb-3 text-3xl font-semibold">Clothing Store</h1>
      {products.length === 0 && <p>No products yet.</p>}
      <ul className="grid gap-6 sm:grid-cols-3">
        {products.map((p) => (
          <li key={p.id} className="border-t border-slate-300 pt-3">
            <h2 className="font-medium">{p.name}</h2>
            <p>৳ {p.price.toString()}</p>
            {p.variants.map((v) => (
              <p key={v.id} className="text-sm text-slate-600">{v.color}, {v.size}: {v.stock.reduce((s, x) => s + x.onHand - x.reserved, 0)} available</p>
            ))}
          </li>
        ))}
      </ul>
    </main>
  );
}
