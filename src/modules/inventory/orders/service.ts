import { db } from "../../lib/db";
import { Prisma } from "../../generated/prisma/client";
import { moveStock } from "../inventory/service";
export type Line = { v: string; q: number };
export const NEXT: Record<string, string[]> = { PENDING: ["CONFIRMED", "CANCELLED"], CONFIRMED: ["PROCESSING", "CANCELLED"], PROCESSING: ["READY", "CANCELLED"], READY: ["SHIPPED", "CANCELLED"], SHIPPED: ["DELIVERED", "FAILED"] };
export const orderNo = (n: number) => `ORD-${String(n).padStart(6, "0")}`;
export const shippingFee = (area: string) => Number(area === "dhaka" ? process.env.SHIPPING_DHAKA || 70 : process.env.SHIPPING_OUTSIDE || 130);

export async function placeOrder(i: { token: string; name: string; phone: string; address: string; area: string; lines: Line[] }) {
  const old = await db.order.findUnique({ where: { token: i.token } });
  if (old) return old;
  const name = i.name.trim(), address = i.address.trim(), phone = i.phone.trim();
  if (!i.token || name.length < 2 || name.length > 100 || address.length < 8 || address.length > 500 || !/^01[3-9]\d{8}$/.test(phone)) throw new Error("Check your name, 11-digit mobile and address");
  const lines = [...i.lines].sort((a, b) => a.v.localeCompare(b.v));
  if (!lines.length || lines.length > 20 || lines.some((l) => !Number.isInteger(l.q) || l.q < 1 || l.q > 10)) throw new Error("Cart is empty or invalid");
  if ((await db.order.count({ where: { phone, status: "PENDING" } })) >= 3) throw new Error("You already have 3 orders waiting");
  return db.$transaction(async (tx) => {
    const items = [];
    for (const l of lines) {
      const v = await tx.variant.findUnique({ where: { id: l.v }, include: { product: true } });
      if (!v?.product.active) throw new Error("A product is no longer available");
      const n = await tx.$executeRaw`UPDATE "StockLevel" SET "reserved" = "reserved" + ${l.q} WHERE "warehouseId" = 'main' AND "variantId" = ${l.v} AND "onHand" - "reserved" >= ${l.q}`;
      if (n !== 1) throw new Error(`Not enough stock: ${v.sku}`);
      items.push({ variantId: v.id, name: v.product.name, sku: v.sku, size: v.size, color: v.color, qty: l.q, unitPrice: v.product.discountPrice ?? v.product.price, unitCost: v.product.costPrice });
    }
    const subtotal = items.reduce((s, x) => s.plus(x.unitPrice.times(x.qty)), new Prisma.Decimal(0));
    const shipping = shippingFee(i.area);
    await tx.customer.createMany({ data: [{ phone, name }], skipDuplicates: true });
    return tx.order.create({ data: { token: i.token, name, phone, address, subtotal, shipping, total: subtotal.plus(shipping), items: { create: items } } });
  });
}
export async function setStatus(id: string, from: string, to: string, actorId: string) {
  if (!NEXT[from]?.includes(to)) throw new Error("Status change not allowed");
  await db.$transaction(async (tx) => {
    const n = await tx.order.updateMany({ where: { id, status: from }, data: { status: to } });
    if (!n.count) throw new Error("Order already changed. Reload.");
    await tx.auditLog.create({ data: { actorId, action: `order:${from}>${to}`, target: id } });
    if (to !== "SHIPPED" && to !== "CANCELLED") return;
    const items = await tx.orderItem.findMany({ where: { orderId: id }, orderBy: { variantId: "asc" } });
    for (const x of items) {
      await tx.stockLevel.update({ where: { warehouseId_variantId: { warehouseId: "main", variantId: x.variantId } }, data: { reserved: { decrement: x.qty } } });
      if (to === "SHIPPED") await moveStock(tx, "main", x.variantId, -x.qty, "Order shipped", actorId);
    }
  });
}
