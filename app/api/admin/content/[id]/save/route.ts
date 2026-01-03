import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUser } from "@/app/lib/auth/session";
import { requirePermission, canAccessContentScope } from "@/app/lib/auth/permissions";
import { writeAudit } from "@/app/lib/audit";

export async function POST(
  req: Request, 
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    requirePermission(user, "content:edit");

    const { id } = await params;
    const body = (await req.json().catch(() => ({}))) as {
      title?: string;
      slug?: string;
      type?: string;
      channel?: string;
      summary?: string;
      data?: Record<string, unknown>;
      note?: string;
    };

    const content = await prisma.content.findUnique({ where: { id } });
    if (!content) {
      return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    }
    if (!canAccessContentScope(user!, content.ownerTeamId)) {
      return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
    }

    const last = await prisma.contentVersion.findFirst({
      where: { contentId: content.id },
      orderBy: { versionNumber: "desc" },
    });
    const nextVersion = (last?.versionNumber || 0) + 1;

    await prisma.content.update({
      where: { id: content.id },
      data: {
        title: body.title ?? content.title,
        slug: body.slug ?? content.slug,
        type: body.type ?? content.type,
        channel: body.channel ?? content.channel,
        summary: body.summary ?? content.summary,
        updatedById: user!.id,
      },
    });

    const v = await prisma.contentVersion.create({
      data: {
        contentId: content.id,
        versionNumber: nextVersion,
        data: JSON.stringify(body.data ?? {}),
        note: body.note ?? "save",
        createdById: user!.id,
      },
    });

    await writeAudit({
      actorId: user!.id,
      action: "edit",
      targetType: "version",
      targetId: v.id,
      meta: { contentId: content.id, versionNumber: nextVersion },
    });

    return NextResponse.json({ versionId: v.id, versionNumber: nextVersion });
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

