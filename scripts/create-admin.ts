import "dotenv/config";
const { db } = await import("../src/lib/db");
const { createStaff } = await import("../src/modules/users/service");
const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env;
if (!email || !password) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env");
if (await db.user.count({ where: { role: "SUPER_ADMIN" } })) console.log("Super admin already exists");
else { await createStaff({ id: "setup", role: "SUPER_ADMIN" }, { name: "Super Admin", email, password, role: "SUPER_ADMIN" }); console.log("Created", email); }
await db.$disconnect();
