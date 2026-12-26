import Link from "next/link";
import { db } from "../../lib/db";
import { requirePermission } from "../../lib/guard";
import { can } from "../../lib/rbac";
import { Logout } from "./logout";
export default async function Admin({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const user = await requirePermission("dashboard.view");
  const [products, variants, staff] = await Promise.all([db.product.count(), db.variant.count(), db.user.count()]);
  return (
    <main className="mx-auto max-w-3xl p-6">
      <header className="mb-6 flex justify-between border-b-4 border-indigo-900 pb-3">
        <span>{user.name} ({user.role})</span><Logout />
      </header>
      {(await searchParams).denied && <p className="mb-4 text-red-700">You do not have access to that page.</p>}
      <p>Products: {products}. Variants: {variants}. Staff: {staff}.</p>
      {can(user.role, "catalog.manage") && <Link href="/admin/products" className="mt-4 block underline">Products</Link>}
      {can(user.role, "stock.manage") && <Link href="/admin/stock" className="mt-4 block underline">Stock</Link>}
      {can(user.role, "purchase.manage") && <Link href="/admin/suppliers" className="mt-4 block underline">Suppliers and materials</Link>}
      {can(user.role, "purchase.view") && <Link href="/admin/purchases" className="mt-4 block underline">Purchases</Link>}
      {can(user.role, "production.manage") && <Link href="/admin/production" className="mt-4 block underline">Production</Link>}
      {can(user.role, "order.manage") && <Link href="/admin/orders" className="mt-4 block underline">Orders</Link>}
      {can(user.role, "pos.use") && <Link href="/pos" className="mt-4 block underline">POS sale</Link>}
      {can(user.role, "crm.view") && <Link href="/admin/customers" className="mt-4 block underline">Customers</Link>}
      {can(user.role, "users.manage") && <Link href="/admin/users" className="mt-4 block underline">Manage staff</Link>}
    </main>
  );
}
