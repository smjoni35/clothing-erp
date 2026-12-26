import Link from "next/link";
import { db } from "../../../lib/db";
import { requirePermission } from "../../../lib/guard";
export default async function Customers({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requirePermission("crm.view");
  const { q } = await searchParams;
  const list = await db.customer.findMany({ where: q ? { OR: [{ phone: { contains: q } }, { name: { contains: q, mode: "insensitive" } }] } : {}, orderBy: { createdAt: "desc" }, take: 100 });
  return (
    <main className="mx-auto max-w-2xl p-6">
      <Link href="/admin" className="underline">Back to dashboard</Link>
      <h1 className="my-4 text-2xl font-semibold">Customers</h1>
      <form className="mb-4"><input name="q" defaultValue={q} placeholder="Name or mobile" className="w-full border border-slate-400 p-2" /></form>
      {!list.length && <p>No customers found.</p>}
      {list.map((c) => <Link key={c.id} href={`/admin/customers/${c.id}`} className="block border-t border-slate-300 py-3">{c.name}, {c.phone} ({c.group})</Link>)}
    </main>
  );
}
