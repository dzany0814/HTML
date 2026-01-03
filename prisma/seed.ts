import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // permissions
  const perms: [string, string][] = [
    ["content:create", "创建内容"],
    ["content:edit", "编辑内容"],
    ["content:submit", "提交审核"],
    ["content:review", "审核内容"],
    ["content:publish", "发布内容"],
    ["content:rollback", "回滚内容"],
    ["user:manage", "用户管理"],
    ["settings:manage", "系统设置"],
  ];

  for (const [key, name] of perms) {
    await prisma.permission.upsert({
      where: { key },
      update: { name },
      create: { key, name },
    });
  }

  // roles
  const roleDefs = [
    { key: "admin", name: "管理员", permKeys: perms.map((p) => p[0]) },
    { key: "editor", name: "编辑", permKeys: ["content:create", "content:edit", "content:submit"] },
    { key: "reviewer", name: "审核员", permKeys: ["content:review", "content:publish", "content:rollback"] },
    { key: "viewer", name: "只读", permKeys: [] as string[] },
  ];

  for (const r of roleDefs) {
    const role = await prisma.role.upsert({
      where: { key: r.key },
      update: { name: r.name },
      create: { key: r.key, name: r.name },
    });

    const permRecords = await prisma.permission.findMany({ where: { key: { in: r.permKeys } } });
    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    for (const p of permRecords) {
      await prisma.rolePermission.create({
        data: { roleId: role.id, permissionId: p.id },
      });
    }
  }

  // default team
  const team = await prisma.team.upsert({
    where: { name: "Core" },
    update: {},
    create: { name: "Core" },
  });

  // admin user
  const email = "admin@local";
  const passwordHash = await bcrypt.hash("Admin12345!", 10);

  const admin = await prisma.user.upsert({
    where: { email },
    update: { passwordHash, status: "active", teamId: team.id },
    create: { email, name: "Admin", passwordHash, status: "active", teamId: team.id },
  });

  const adminRole = await prisma.role.findUnique({ where: { key: "admin" } });
  if (adminRole) {
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: admin.id, roleId: adminRole.id } },
      update: {},
      create: { userId: admin.id, roleId: adminRole.id },
    });
  }

  console.log("Seed done. admin:", email, "password: Admin12345!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => prisma.$disconnect());

