import { redirect } from "next/navigation";
import { randomUUID } from "node:crypto";
import { readCart, writeCart } from "../../lib/cart";
import { orderNo, placeOrder, shippingFee } from "../../modules/orders/service";
async function order(f: FormData) {
  "use server";
  const g = (k: string) => String(f.get(k) ?? "");
  let to: string;
  try {
    const o = await placeOrder({ token: g("token"), name: g("name"), phone: g("phone"), address: g("address"), area: g("area"), lines: await readCart() });
    await writeCart([]);
    to = `/track?done=1&n=${orderNo(o.number)}&p=${o.phone}`;
  } catch (e) {
    const m = e instanceof Error && e.message.length < 60 ? e.message : "Order failed. Try again.";
    to = `/checkout?error=${encodeURIComponent(m)}`;
  }
  redirect(to);
}
export default async function Checkout({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (!(await readCart()).length) redirect("/cart");
  const box = "border border-slate-400 p-2";
  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="mb-4 text-2xl font-semibold">Checkout</h1>
      <p role="alert" className="text-red-700">{(await searchParams).error}</p>
      <form action={order} className="grid gap-3">
        <input type="hidden" name="token" value={randomUUID()} />
        <input name="name" required placeholder="Full name" className={box} />
        <input name="phone" type="tel" required placeholder="01XXXXXXXXX" className={box} />
        <textarea name="address" required placeholder="Full delivery address" className={box} />
        <select name="area" className={box}><option value="dhaka">Inside Dhaka, delivery ৳ {shippingFee("dhaka")}</option><option value="outside">Outside Dhaka, delivery ৳ {shippingFee("outside")}</option></select>
        <p>Payment: cash on delivery.</p>
        <button className="bg-indigo-900 p-3 text-white">Place order</button>
      </form>
    </main>
  );
}
