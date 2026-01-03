import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUser } from "@/app/lib/auth/session";
import { requirePermission, canAccessContentScope } from "@/app/lib/auth/permissions";
import { writeAudit } from "@/app/lib/audit";

export async function DELETE(
  _: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  requirePermission(user, "content:edit");

  const { id } = await params;

  const content = await prisma.content.findUnique({
    where: { id },
  });

  if (!content) {
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  }

  if (!canAccessContentScope(user!, content.ownerTeamId)) {
    return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  }

  // 删除相关的版本和审核任务
  await prisma.reviewTask.deleteMany({ where: { contentId: id } });
  await prisma.contentVersion.deleteMany({ where: { contentId: id } });
  await prisma.content.delete({ where: { id } });

  await writeAudit({
    actorId: user!.id,
    action: "delete",
    targetType: "content",
    targetId: id,
    meta: { slug: content.slug, title: content.title },
  });

  return NextResponse.json({ ok: true });
}

