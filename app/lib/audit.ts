import { prisma } from "@/app/lib/prisma";

export async function writeAudit(params: {
  actorId: string;
  action: string;
  targetType: string;
  targetId: string;
  meta?: Record<string, unknown>;
  ip?: string | null;
  userAgent?: string | null;
}) {
  await prisma.auditLog.create({
    data: {
      actorId: params.actorId,
      action: params.action,
      targetType: params.targetType,
      targetId: params.targetId,
      meta: params.meta ? JSON.stringify(params.meta) : null,
      ip: params.ip ?? null,
      userAgent: params.userAgent ?? null,
    },
  });
}

