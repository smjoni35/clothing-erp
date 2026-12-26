export const ROLES = ["SUPER_ADMIN", "ADMIN", "MANAGER", "INVENTORY", "SALES", "ACCOUNTANT", "MARKETING"] as const;
export type Role = (typeof ROLES)[number];
const ALL = [...ROLES];
export const PERMISSIONS = {
  "dashboard.view": ALL,
  "users.manage": ["SUPER_ADMIN", "ADMIN"],
  "catalog.manage": ["SUPER_ADMIN", "ADMIN", "MANAGER"],
  "purchase.view": ["SUPER_ADMIN", "ADMIN", "MANAGER", "INVENTORY", "ACCOUNTANT"],
  "purchase.manage": ["SUPER_ADMIN", "ADMIN", "MANAGER", "INVENTORY"],
  "supplier.pay": ["SUPER_ADMIN", "ADMIN", "ACCOUNTANT"],
  "production.manage": ["SUPER_ADMIN", "ADMIN", "MANAGER", "INVENTORY"],
  "order.manage": ["SUPER_ADMIN", "ADMIN", "MANAGER", "SALES"],
  "pos.use": ["SUPER_ADMIN", "ADMIN", "MANAGER", "SALES"],
  "crm.view": ["SUPER_ADMIN", "ADMIN", "MANAGER", "SALES", "MARKETING"],
  "stock.manage": ["SUPER_ADMIN", "ADMIN", "MANAGER", "INVENTORY"],
} satisfies Record<string, Role[]>;
export type Permission = keyof typeof PERMISSIONS;
export const can = (role: string, p: Permission) => (PERMISSIONS[p] as string[]).includes(role);
