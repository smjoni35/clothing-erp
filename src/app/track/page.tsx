import Link from "next/link";
import { db } from "../../lib/db";
export default async function Track({ searchParams }: { searchParams: Promise<{ n?: string; p?: string; done?: string }> }) {
  const { n, p, done } = await searchParams;
  const num = Number(n?.replace(/\D/g, ""));
  const o = num > 0 && num < 1e9 && p ? await db.order.findFirst({ where: { number: num, phone: p }, include: { items: true } }) : null;
  const box = "border border-slate-400 p-2";
  return (
    <main className="mx-auto max-w-md p-6">
      <Link href="/" className="underline">Back to store</Link>
      <h1 className="my-4 text-2xl font-semibold">{done ? "Order received" : "Track order"}</h1>
      <form className="mb-6 grid gap-2"><input name="n" defaultValue={n} required placeholder="Order number" className={box} /><input name="p" defaultValue={p} required placeholder="Mobile number" className={box} /><button className="bg-indigo-900 p-2 text-white">Check status</button></form>
      {o ? <div><p className="font-semibold">{n}: {o.status}</p>{o.items.map((i) => <p key={i.id}>{i.name}, {i.color}, {i.size} × {i.qty}</p>)}<p>Total: ৳ {o.total.toString()}</p></div> : n && <p>No order found with these details.</p>}
    </main>
  );
}
