import { db } from "../../lib/db";
import { Prisma } from "../../generated/prisma/client";
export function dec(s: string, places = 2, zero = false) {
  if (!new RegExp(`^\\d{1,8}(\\.\\d{1,${places}})?$`).test(s) || (!zero && Number(s) === 0)) throw new Error("Invalid number");
  return new Prisma.Decimal(s);
}
export async function createPurchase(supplierId: string, lines: { materialId: string; qty: string; price: string }[], actorId: string) {
  if (!lines.length) throw new Error("Add at least one item");
  const items = lines.map((l) => ({ materialId: l.materialId, qty: dec(l.qty, 3), price: dec(l.price) })).sort((a, b) => a.materialId.localeCompare(b.materialId));
  const total = items.reduce((s, i) => s.plus(i.qty.times(i.price).toDecimalPlaces(2)), new Prisma.Decimal(0));
  await db.$transaction(async (tx) => {
    for (const i of items) {
      // increment first: it locks the row while the average is recalculated
      const m = await tx.material.update({ where: { id: i.materialId }, data: { qty: { increment: i.qty } } });
      const avgCost = m.qty.minus(i.qty).times(m.avgCost).plus(i.qty.times(i.price)).dividedBy(m.qty);
      await tx.material.update({ where: { id: m.id }, data: { avgCost } });
    }
    await tx.purchase.create({ data: { supplierId, total, actorId, items: { create: items } } });
  });
}
export async function paySupplier(purchaseId: string, amount: string, actorId: string) {
  const a = dec(amount);
  await db.$transaction(async (tx) => {
    const n = await tx.$executeRaw`UPDATE "Purchase" SET "paid" = "paid" + ${a} WHERE "id" = ${purchaseId} AND "paid" + ${a} <= "total"`;
    if (n !== 1) throw new Error("Payment is more than the due");
    await tx.supplierPayment.create({ data: { purchaseId, amount: a, actorId } });
  });
}
