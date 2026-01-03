import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUser } from "@/app/lib/auth/session";
import { requirePermission, canAccessContentScope } from "@/app/lib/auth/permissions";
import { writeAudit } from "@/app/lib/audit";

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    requirePermission(user, "content:edit");

    const url = new URL(req.url);
    const q = url.searchParams.get("q") || "";
    const status = url.searchParams.get("status") || "";
    const type = url.searchParams.get("type") || "";

    const rows = await prisma.content.findMany({
      where: {
        AND: [
          q ? { OR: [{ title: { contains: q } }, { slug: { contains: q } }] } : {},
          status ? { status } : {},
          type ? { type } : {},
        ],
      },
      orderBy: { updatedAt: "desc" },
      take: 200,
      select: { 
        id: true, 
        title: true, 
        slug: true, 
        type: true, 
        channel: true, 
        status: true, 
        updatedAt: true, 
        ownerTeamId: true 
      },
    });

    const filtered = rows.filter((c) => canAccessContentScope(user!, c.ownerTeamId));
    return NextResponse.json({ items: filtered });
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

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    requirePermission(user, "content:create");

    const body = (await req.json().catch(() => ({}))) as Partial<{
      title: string;
      slug: string;
      type: string;
      channel: string;
      summary: string;
    }>;

    if (!body.title || !body.slug || !body.type || !body.channel) {
      return NextResponse.json({ error: "缺少字段：title/slug/type/channel" }, { status: 400 });
    }

    // 检查slug是否已存在
    const existing = await prisma.content.findUnique({ where: { slug: body.slug } });
    if (existing) {
      return NextResponse.json({ error: "slug已存在" }, { status: 400 });
    }

    const content = await prisma.content.create({
      data: {
        title: body.title,
        slug: body.slug,
        type: body.type,
        channel: body.channel,
        summary: body.summary || null,
        status: "draft",
        ownerTeamId: user!.teamId,
        createdById: user!.id,
        updatedById: user!.id,
      },
    });

    await prisma.contentVersion.create({
      data: {
        contentId: content.id,
        versionNumber: 1,
        data: JSON.stringify({ blocks: [], html: "", seo: {} }),
        note: "init",
        createdById: user!.id,
      },
    });

    await writeAudit({
      actorId: user!.id,
      action: "create",
      targetType: "content",
      targetId: content.id,
      meta: { slug: content.slug },
    });

    return NextResponse.json({ id: content.id });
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

