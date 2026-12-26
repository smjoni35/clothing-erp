import { db } from "../../lib/db";
import { moveStock } from "../inventory/service";
import { dec } from "../purchasing/service";
export const STAGES = ["PLANNED", "CUTTING", "SEWING", "FINISHING", "QC"];
export async function createOrder(variantId: string, planned: number) {
  if (!Number.isInteger(planned) || planned < 1 || planned > 100000) throw new Error("Invalid quantity");
  await db.productionOrder.create({ data: { variantId, planned } });
}
export async function nextStage(id: string, from: string) {
  const to = STAGES[STAGES.indexOf(from) + 1];
  if (!STAGES.includes(from) || !to) throw new Error("No next stage");
  await db.productionOrder.updateMany({ where: { id, status: from }, data: { status: to } });
}
export async function useMaterial(orderId: string, materialId: string, used: string, wasted: string, actorId: string) {
  const u = dec(used, 3), w = dec(wasted || "0", 3, true), all = u.plus(w);
  await db.$transaction(async (tx) => {
    const n = await tx.material.updateMany({ where: { id: materialId, qty: { gte: all } }, data: { qty: { decrement: all } } });
    if (!n.count) throw new Error("Not enough material");
    const m = await tx.material.findUniqueOrThrow({ where: { id: materialId } });
    const o = await tx.productionOrder.updateMany({ where: { id: orderId, status: { in: STAGES } }, data: { materialCost: { increment: all.times(m.avgCost).toDecimalPlaces(2) } } });
    if (!o.count) throw new Error("Order already finished");
    await tx.materialUse.create({ data: { orderId, materialId, used: u, wasted: w, actorId } });
  });
}
export async function finishOrder(id: string, good: number, rejected: number, otherCost: string, actorId: string) {
  if (![good, rejected].every((n) => Number.isInteger(n) && n >= 0 && n <= 100000) || good < 1) throw new Error("Invalid quantity");
  const other = dec(otherCost || "0", 2, true);
  await db.$transaction(async (tx) => {
    const n = await tx.productionOrder.updateMany({ where: { id, status: "QC" }, data: { status: "DONE", good, rejected, otherCost: other } });
    if (!n.count) throw new Error("Order must be in QC");
    const o = await tx.productionOrder.findUniqueOrThrow({ where: { id }, include: { variant: { include: { product: true } } } });
    const p = o.variant.product;
    const have = (await tx.stockLevel.aggregate({ where: { variant: { productId: p.id } }, _sum: { onHand: true } }))._sum.onHand ?? 0;
    const costPrice = p.costPrice.times(have).plus(o.materialCost).plus(other).dividedBy(have + good).toDecimalPlaces(2);
    await tx.product.update({ where: { id: p.id }, data: { costPrice } });
    await moveStock(tx, "main", o.variantId, good, "Production output", actorId);
  });
}
