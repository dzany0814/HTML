import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUser } from "@/app/lib/auth/session";
import { requirePermission, canAccessContentScope } from "@/app/lib/auth/permissions";
import { writeAudit } from "@/app/lib/audit";
import { revalidatePath } from "next/cache";

export async function POST(
  req: Request, 
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    requirePermission(user, "content:publish");

    const { id } = await params;
    const body = (await req.json().catch(() => ({}))) as { versionId?: string };
    const content = await prisma.content.findUnique({ where: { id } });
    if (!content) {
      return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    }
    if (!canAccessContentScope(user!, content.ownerTeamId)) {
      return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
    }

    const version = body.versionId
      ? await prisma.contentVersion.findUnique({ where: { id: body.versionId } })
      : await prisma.contentVersion.findFirst({ 
          where: { contentId: content.id }, 
          orderBy: { versionNumber: "desc" } 
        });

    if (!version || version.contentId !== content.id) {
      return NextResponse.json({ error: "INVALID_VERSION" }, { status: 400 });
    }

    await prisma.content.update({
      where: { id: content.id },
      data: {
        status: "published",
        publishedVersionId: version.id,
        publishedAt: new Date(),
        publishedById: user!.id,
      },
    });

    await writeAudit({
      actorId: user!.id,
      action: "publish",
      targetType: "content",
      targetId: content.id,
      meta: { versionId: version.id, versionNumber: version.versionNumber },
    });

    // 按前台路由刷新缓存
    revalidatePath(`/news/${content.slug}`);
    revalidatePath(`/tools/${content.slug}`);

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

