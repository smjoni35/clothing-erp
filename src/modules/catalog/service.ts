import { createHash } from "node:crypto";
import { db } from "../../lib/db";
const slugify = (s: string) => s.trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
const list = (s: string) => [...new Set(s.split(",").map((x) => x.trim()).filter(Boolean))];
const money = (s: string) => { if (!/^\d{1,9}(\.\d{1,2})?$/.test(s)) throw new Error("Invalid price"); return s; };

export async function createCategory(name: string) {
  if (!slugify(name)) throw new Error("Name required");
  await db.category.create({ data: { name: name.trim(), slug: slugify(name) } });
}
export async function createProduct(i: Record<"name" | "sku" | "categoryId" | "gender" | "description" | "price" | "costPrice" | "discountPrice" | "sizes" | "colors", string>) {
  const sizes = list(i.sizes), colors = list(i.colors), sku = i.sku.trim().toUpperCase();
  if (!slugify(i.name) || !sku || !sizes.length || !colors.length || sizes.length * colors.length > 100) throw new Error("Invalid product");
  if (i.discountPrice && Number(i.discountPrice) >= Number(i.price)) throw new Error("Discount must be lower than price");
  return db.product.create({ data: {
    name: i.name.trim(), sku, slug: slugify(`${i.name}-${sku}`), categoryId: i.categoryId, gender: i.gender, description: i.description,
    price: money(i.price), costPrice: money(i.costPrice), discountPrice: i.discountPrice ? money(i.discountPrice) : null,
    variants: { create: colors.flatMap((color) => sizes.map((size) => ({ size, color, sku: `${sku}-${slugify(color)}-${slugify(size)}`.toUpperCase() }))) },
  } });
}
export async function addImage(productId: string, file: File) {
  const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: key, CLOUDINARY_API_SECRET: secret } = process.env;
  if (!cloud || !key || !secret) throw new Error("Cloudinary not configured");
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 4_000_000) throw new Error("Invalid image");
  const timestamp = String(Math.floor(Date.now() / 1000));
  const body = new FormData();
  body.set("file", file); body.set("api_key", key); body.set("timestamp", timestamp); body.set("folder", "products");
  body.set("signature", createHash("sha1").update(`folder=products&timestamp=${timestamp}${secret}`).digest("hex"));
  const r = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: "POST", body });
  if (!r.ok) throw new Error("Upload failed");
  const j = (await r.json()) as { secure_url: string; public_id: string };
  await db.productImage.create({ data: { productId, url: j.secure_url.replace("/upload/", "/upload/f_auto,q_auto,w_900/"), publicId: j.public_id } });
}
