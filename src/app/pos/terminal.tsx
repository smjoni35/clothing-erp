"use client";
import { useState } from "react";
import { complete } from "./actions";
type Item = { id: string; sku: string; barcode: string | null; label: string; price: number; stock: number };
const box = "border border-slate-400 p-2";
export function Terminal({ items, token }: { items: Item[]; token: string }) {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [code, setCode] = useState("");
  const [f, setF] = useState({ discount: "", method: "CASH", txnId: "", phone: "", name: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (id: string, q: number) => setCart((c) => { const n = { ...c, [id]: q }; if (q < 1) delete n[id]; return n; });
  const rows = items.filter((i) => cart[i.id]);
  const total = rows.reduce((s, i) => s + i.price * cart[i.id], 0) - (Number(f.discount) || 0);
  const s = code.trim().toLowerCase();
  const found = s ? items.filter((i) => `${i.sku} ${i.barcode ?? ""} ${i.label}`.toLowerCase().includes(s)).slice(0, 6) : [];
  const add = (i: Item) => { set(i.id, (cart[i.id] ?? 0) + 1); setCode(""); };
  const field = (k: keyof typeof f, placeholder: string) => <input value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} placeholder={placeholder} className={box} />;
  return (
    <div className="grid gap-3">
      <form onSubmit={(e) => { e.preventDefault(); const hit = items.find((i) => i.barcode?.toLowerCase() === s || i.sku.toLowerCase() === s) ?? (found.length === 1 ? found[0] : null); if (hit) add(hit); }}>
        <input autoFocus value={code} onChange={(e) => setCode(e.target.value)} placeholder="Scan barcode or search" className={`${box} w-full`} />
      </form>
      {found.map((i) => <button key={i.id} onClick={() => add(i)} className={`${box} text-left`}>{i.label}, ৳ {i.price} (stock {i.stock})</button>)}
      {rows.map((i) => <div key={i.id} className="flex items-center gap-2 border-t border-slate-300 py-2">
        <span className="grow">{i.label}, ৳ {i.price}</span>
        <input type="number" min="0" aria-label="Quantity" value={cart[i.id]} onChange={(e) => set(i.id, Number(e.target.value))} className={`${box} w-20`} />
      </div>)}
      {field("discount", "Discount (৳)")}{field("phone", "Customer mobile (optional)")}{field("name", "Customer name (optional)")}
      <select value={f.method} onChange={(e) => setF({ ...f, method: e.target.value })} className={box}><option>CASH</option><option>BKASH</option><option>NAGAD</option><option>ROCKET</option></select>
      {f.method !== "CASH" && field("txnId", "Transaction ID, check it on your merchant phone")}
      <p className="text-2xl">Total: ৳ {total.toFixed(2)}</p>
      <p role="alert" className="text-red-700">{error}</p>
      <button disabled={busy || !rows.length} className="bg-indigo-900 p-3 text-white disabled:opacity-40" onClick={async () => {
        setBusy(true); setError("");
        const r = await complete({ token, ...f, lines: rows.map((i) => ({ v: i.id, q: cart[i.id] })) });
        if (r?.error) { setError(r.error); setBusy(false); }
      }}>Complete sale</button>
    </div>
  );
}
