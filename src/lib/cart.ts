import { cookies } from "next/headers";
import type { Line } from "../modules/orders/service";
export async function readCart(): Promise<Line[]> {
  // cookies() must stay outside try, so Next.js can mark the page as dynamic
  const raw = (await cookies()).get("cart")?.value ?? "[]";
  try { const x = JSON.parse(raw); return Array.isArray(x) ? x.filter((l) => typeof l?.v === "string" && Number.isInteger(l.q)).slice(0, 20) : []; }
  catch { return []; }
}
export async function writeCart(lines: Line[]) {
  (await cookies()).set("cart", JSON.stringify(lines), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 604800, path: "/" });
}
