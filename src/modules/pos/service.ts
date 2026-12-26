import { db } from "../../lib/db";
import { Prisma } from "../../generated/prisma/client";
import { moveStock } from "../inventory/service";
import { dec } from "../purchasing/service";
export const METHODS = ["CASH", "BKASH", "NAGAD", "ROCKET"];
export type Sale = { token: string; lines: { v: string; q: number }[]; discount: string; method: string; txnId: string; phone: string; name: string };
export async function sell(i: Sale, cashierId: string) {
  const old = await db.posSale.findUnique({ where: { token: i.token } });
  if (old) return old;
  const phone = i.phone.trim() || null, txnId = i.txnId.trim() || null;
  if (!METHODS.includes(i.method)) throw new Error("Choose a payment method");
  if (i.method !== "CASH" && !txnId) throw new Error("Transaction ID is required");
  if (phone && !/^01[3-9]\d{8}$/.test(phone)) throw new Error("Invalid mobile number");
  const lines = [...i.lines].sort((a, b) => a.v.localeCompare(b.v));
  if (!lines.length || lines.some((l) => !Number.isInteger(l.q) || l.q < 1 || l.q > 1000)) throw new Error("Cart is empty or invalid");
  const discount = dec(i.discount || "0", 2, true);
  return db.$transaction(async (tx) => {
    const items = [];
    for (const l of lines) {
      const v = await tx.variant.findUniqueOrThrow({ where: { id: l.v }, include: { product: true } });
      await moveStock(tx, "main", v.id, -l.q, "POS sale", cashierId);
      items.push({ variantId: v.id, name: v.product.name, sku: v.sku, qty: l.q, unitPrice: v.product.discountPrice ?? v.product.price, unitCost: v.product.costPrice });
    }
    const subtotal = items.reduce((s, x) => s.plus(x.unitPrice.times(x.qty)), new Prisma.Decimal(0));
    if (discount.gt(subtotal)) throw new Error("Discount is more than the total");
    if (phone) await tx.customer.createMany({ data: [{ phone, name: i.name.trim() || "Walk-in" }], skipDuplicates: true });
    return tx.posSale.create({ data: { token: i.token, phone, subtotal, discount, total: subtotal.minus(discount), method: i.method, txnId, cashierId, items: { create: items } } });
  });
}
