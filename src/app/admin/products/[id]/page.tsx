import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "../../../../lib/db";
import { act, box, button, field } from "../../../../lib/action";
import { requirePermission } from "../../../../lib/guard";
import { addImage } from "../../../../modules/catalog/service";
async function upload(f: FormData) {
  "use server";
  const id = field(f, "id");
  await act("catalog.manage", `/admin/products/${encodeURIComponent(id)}`, () => addImage(id, f.get("file") as File));
}
async function toggle(f: FormData) {
  "use server";
  const id = field(f, "id");
  await act("catalog.manage", `/admin/products/${encodeURIComponent(id)}`, () => db.product.update({ where: { id }, data: { active: field(f, "active") === "1" } }));
}
async function barcode(f: FormData) {
  "use server";
  const id = field(f, "id");
  await act("catalog.manage", `/admin/products/${encodeURIComponent(id)}`, () => db.variant.update({ where: { id: field(f, "variantId") }, data: { barcode: field(f, "barcode").trim() || null } }));
}
export default async function Product({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  await requirePermission("catalog.manage");
  const p = await db.product.findUnique({ where: { id: (await params).id }, include: { images: true, variants: true } });
  if (!p) notFound();
  return (
    <main className="mx-auto max-w-3xl p-6">
      <Link href="/admin/products" className="underline">Back to products</Link>
      <h1 className="my-4 text-2xl font-semibold">{p.name}</h1>
      <p role="alert" className="text-red-700">{(await searchParams).error}</p>
      <form action={toggle} className="mb-4"><input type="hidden" name="id" value={p.id} /><input type="hidden" name="active" value={p.active ? "0" : "1"} /><button className={box}>{p.active ? "Hide from store" : "Show in store"}</button></form>
      <form action={upload} className="mb-4 flex flex-wrap gap-2"><input type="hidden" name="id" value={p.id} /><input type="file" name="file" accept="image/jpeg,image/png,image/webp" required className={box} /><button className={button}>Upload image</button></form>
      <div className="flex flex-wrap gap-2">{p.images.map((i) => <img key={i.id} src={i.url} alt={p.name} className="w-32" />)}</div>
      {p.variants.map((v) => <form key={v.id} action={barcode} className="flex flex-wrap items-center gap-2 border-t border-slate-300 py-2"><input type="hidden" name="id" value={p.id} /><input type="hidden" name="variantId" value={v.id} /><span className="grow">{v.color}, {v.size} ({v.sku})</span><input name="barcode" defaultValue={v.barcode ?? ""} placeholder="Barcode" className={box} /><button className={box}>Save</button></form>)}
    </main>
  );
}
