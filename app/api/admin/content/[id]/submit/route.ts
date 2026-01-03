import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUser } from "@/app/lib/auth/session";
import { requirePermission, canAccessContentScope } from "@/app/lib/auth/permissions";
import { writeAudit } from "@/app/lib/audit";

export async function POST(
  _: Request, 
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    requirePermission(user, "content:submit");

    const { id } = await params;
    const content = await prisma.content.findUnique({ where: { id } });
    if (!content) {
      return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    }
    if (!canAccessContentScope(user!, content.ownerTeamId)) {
      return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
    }

    const latest = await prisma.contentVersion.findFirst({
      where: { contentId: content.id },
      orderBy: { versionNumber: "desc" },
    });
    if (!latest) {
      return NextResponse.json({ error: "NO_VERSION" }, { status: 400 });
    }

    const task = await prisma.reviewTask.create({
      data: {
        contentId: content.id,
        fromVersionId: latest.id,
        status: "pending",
      },
    });

    await prisma.content.update({
      where: { id: content.id },
      data: { status: "in_review" },
    });

    await writeAudit({
      actorId: user!.id,
      action: "submit",
      targetType: "reviewTask",
      targetId: task.id,
      meta: { contentId: content.id, versionId: latest.id, versionNumber: latest.versionNumber },
    });

    return NextResponse.json({ taskId: task.id });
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

