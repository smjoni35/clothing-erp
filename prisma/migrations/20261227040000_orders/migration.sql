CREATE TABLE "Order" (
  "id" TEXT NOT NULL, "number" SERIAL NOT NULL, "token" TEXT NOT NULL, "name" TEXT NOT NULL, "phone" TEXT NOT NULL, "address" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'PENDING', "subtotal" DECIMAL(12,2) NOT NULL, "shipping" DECIMAL(12,2) NOT NULL, "total" DECIMAL(12,2) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Order_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "OrderItem" (
  "id" TEXT NOT NULL, "orderId" TEXT NOT NULL, "variantId" TEXT NOT NULL, "name" TEXT NOT NULL, "sku" TEXT NOT NULL, "size" TEXT NOT NULL, "color" TEXT NOT NULL,
  "qty" INTEGER NOT NULL, "unitPrice" DECIMAL(12,2) NOT NULL, "unitCost" DECIMAL(12,2) NOT NULL,
  CONSTRAINT "OrderItem_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Order_number_key" ON "Order"("number");
CREATE UNIQUE INDEX "Order_token_key" ON "Order"("token");
CREATE INDEX "Order_phone_idx" ON "Order"("phone");
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
