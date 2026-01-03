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
        status: "rejected",
        reviewerId: user!.id,
        note: body.note || "rejected",
        reviewedAt: new Date(),
      },
      include: { content: true },
    });

    await prisma.content.update({
      where: { id: task.contentId },
      data: { status: "rejected" },
    });

    await writeAudit({
      actorId: user!.id,
      action: "reject",
      targetType: "reviewTask",
      targetId: task.id,
      meta: { contentId: task.contentId },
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

