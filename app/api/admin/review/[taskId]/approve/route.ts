import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUser } from "@/app/lib/auth/session";
import { requirePermission } from "@/app/lib/auth/permissions";
import { writeAudit } from "@/app/lib/audit";

export async function POST(
  req: Request, 
  { params }: { params: Promise<{ taskId: string }> }
) {
  try {
    const user = await getCurrentUser();
    requirePermission(user, "content:review");

    const { taskId } = await params;
    const body = (await req.json().catch(() => ({}))) as { note?: string };

    const task = await prisma.reviewTask.update({
      where: { id: taskId },
      data: {
        status: "approved",
        reviewerId: user!.id,
        note: body.note || null,
        reviewedAt: new Date(),
      },
      include: { content: true, fromVersion: true },
    });

    await prisma.content.update({
      where: { id: task.contentId },
      data: { status: "ready" },
    });

    await writeAudit({
      actorId: user!.id,
      action: "approve",
      targetType: "reviewTask",
      targetId: task.id,
      meta: { 
        contentId: task.contentId, 
        versionId: task.fromVersionId, 
        versionNumber: task.fromVersion.versionNumber 
      },
    });

    return NextResponse.json({ ok: true });
  } catch (e: unknown) {
    const error = e as Error;
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    }
    if (error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
    }
    throw e;
  }
}

