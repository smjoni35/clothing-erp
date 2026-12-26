import Link from "next/link";
import { db } from "../lib/db";
export const dynamic = "force-dynamic";
export default async function Home({ searchParams }: { searchParams: Promise<{ g?: string; q?: string }> }) {
  const { g, q } = await searchParams;
  const products = await db.product.findMany({ where: { active: true, gender: g === "MEN" || g === "WOMEN" ? g : undefined, name: q ? { contains: q, mode: "insensitive" } : undefined }, include: { images: { take: 1, orderBy: { createdAt: "asc" } } }, orderBy: { createdAt: "desc" }, take: 40 });
  return (
    <main className="mx-auto max-w-5xl p-6">
      <header className="mb-6 border-b-4 border-indigo-900 pb-3">
        <h1 className="text-3xl font-semibold">Clothing Store</h1>
        <nav className="mt-2 flex gap-4 underline"><Link href="/">All</Link><Link href="/?g=MEN">Men</Link><Link href="/?g=WOMEN">Women</Link><Link href="/cart">Cart</Link><Link href="/track">Track order</Link></nav>
      </header>
      <form className="mb-6"><input name="q" defaultValue={q} placeholder="Search products" className="w-full border border-slate-400 p-2" /></form>
      {products.length === 0 && <p>No products found.</p>}
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {products.map((p) => (
          <li key={p.id}><Link href={`/product/${p.id}`}>
            {p.images[0] && <img src={p.images[0].url} alt={p.name} className="mb-2 aspect-[3/4] w-full object-cover" />}
            <h2 className="font-medium">{p.name}</h2>
            <p>৳ {(p.discountPrice ?? p.price).toString()} {p.discountPrice && <s className="text-slate-500">৳ {p.price.toString()}</s>}</p>
          </Link></li>
        ))}
      </ul>
    </main>
  );
}
