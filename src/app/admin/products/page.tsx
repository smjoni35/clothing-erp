import Link from "next/link";
import { db } from "../../../lib/db";
import { act, box, button, field } from "../../../lib/action";
import { requirePermission } from "../../../lib/guard";
import { createCategory, createProduct } from "../../../modules/catalog/service";
const PATH = "/admin/products";
async function addCategory(f: FormData) { "use server"; await act("catalog.manage", PATH, () => createCategory(field(f, "name"))); }
async function addProduct(f: FormData) {
  "use server";
  await act("catalog.manage", PATH, () => createProduct(Object.fromEntries(["name", "sku", "categoryId", "gender", "description", "price", "costPrice", "discountPrice", "sizes", "colors"].map((k) => [k, field(f, k)])) as Parameters<typeof createProduct>[0]));
}
export default async function Products({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requirePermission("catalog.manage");
  const [categories, products] = await Promise.all([
    db.category.findMany({ orderBy: { name: "asc" } }),
    db.product.findMany({ orderBy: { createdAt: "desc" }, take: 100 }),
  ]);
  const input = (name: string, placeholder: string, required = true) => <input name={name} placeholder={placeholder} required={required} className={box} />;
  return (
    <main className="mx-auto max-w-3xl p-6">
      <Link href="/admin" className="underline">Back to dashboard</Link>
      <h1 className="my-4 text-2xl font-semibold">Products</h1>
      <p role="alert" className="text-red-700">{(await searchParams).error}</p>
      <form action={addCategory} className="my-4 flex gap-2">{input("name", "New category")}<button className={button}>Add category</button></form>
      <form action={addProduct} className="mb-8 grid gap-2 sm:grid-cols-2">
        {input("name", "Product name")}{input("sku", "SKU, e.g. JN001")}
        <select name="categoryId" required className={box}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <select name="gender" className={box}><option>MEN</option><option>WOMEN</option><option>UNISEX</option></select>
        {input("price", "Selling price")}{input("costPrice", "Cost price")}{input("discountPrice", "Discount price (optional)", false)}
        {input("sizes", "Sizes: 30,32,34")}{input("colors", "Colors: Black,Blue")}{input("description", "Description", false)}
        <button className={button}>Add product</button>
      </form>
      {products.map((p) => (
        <Link key={p.id} href={`${PATH}/${p.id}`} className="block border-t border-slate-300 py-3">{p.name} ({p.sku}), ৳ {p.price.toString()} {p.active ? "" : "(hidden)"}</Link>
      ))}
    </main>
  );
}
