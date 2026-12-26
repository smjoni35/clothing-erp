import { db } from "../../lib/db";
// Only way to change on-hand stock: update + ledger row in one transaction.
export async function adjustStock(warehouseId: string, variantId: string, quantity: number, reason: string) {
  if (!Number.isInteger(quantity) || quantity === 0) throw new Error("Invalid quantity");
  await db.$transaction(async (tx) => {
    await tx.stockLevel.createMany({ data: [{ warehouseId, variantId }], skipDuplicates: true });
    const n = await tx.$executeRaw`UPDATE "StockLevel" SET "onHand" = "onHand" + ${quantity}
      WHERE "warehouseId" = ${warehouseId} AND "variantId" = ${variantId} AND "onHand" + ${quantity} >= "reserved"`;
    if (n !== 1) throw new Error("Insufficient stock");
    await tx.stockMovement.create({ data: { warehouseId, variantId, quantity, reason } });
  });
}
