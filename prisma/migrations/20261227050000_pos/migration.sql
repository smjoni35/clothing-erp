CREATE TABLE "Customer" (
  "id" TEXT NOT NULL, "phone" TEXT NOT NULL, "name" TEXT NOT NULL, "group" TEXT NOT NULL DEFAULT 'REGULAR', "note" TEXT NOT NULL DEFAULT '',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "Customer_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "PosSale" (
  "id" TEXT NOT NULL, "number" SERIAL NOT NULL, "token" TEXT NOT NULL, "phone" TEXT, "subtotal" DECIMAL(12,2) NOT NULL, "discount" DECIMAL(12,2) NOT NULL, "total" DECIMAL(12,2) NOT NULL,
  "method" TEXT NOT NULL, "txnId" TEXT, "cashierId" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "PosSale_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "PosSaleItem" (
  "id" TEXT NOT NULL, "saleId" TEXT NOT NULL, "variantId" TEXT NOT NULL, "name" TEXT NOT NULL, "sku" TEXT NOT NULL, "qty" INTEGER NOT NULL,
  "unitPrice" DECIMAL(12,2) NOT NULL, "unitCost" DECIMAL(12,2) NOT NULL, CONSTRAINT "PosSaleItem_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Customer_phone_key" ON "Customer"("phone");
CREATE UNIQUE INDEX "PosSale_number_key" ON "PosSale"("number");
CREATE UNIQUE INDEX "PosSale_token_key" ON "PosSale"("token");
CREATE INDEX "PosSale_phone_idx" ON "PosSale"("phone");
CREATE INDEX "PosSale_createdAt_idx" ON "PosSale"("createdAt");
ALTER TABLE "PosSaleItem" ADD CONSTRAINT "PosSaleItem_saleId_fkey" FOREIGN KEY ("saleId") REFERENCES "PosSale"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
INSERT INTO "Customer" ("id","phone","name") SELECT DISTINCT ON ("phone") "id","phone","name" FROM "Order" ORDER BY "phone","createdAt";
