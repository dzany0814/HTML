import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUser } from "@/app/lib/auth/session";
import { requirePermission } from "@/app/lib/auth/permissions";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  requirePermission(user, "content:edit");

  const { id } = await params;
  const { doc } = await req.json();
  
  const content = await prisma.content.findUnique({
    where: { id },
    include: { draftVersion: true },
  });
  
  if (!content) return NextResponse.json({ error: "不存在" }, { status: 404 });

  const lastVersion = await prisma.contentVersion.findFirst({
    where: { contentId: content.id },
    orderBy: { versionNumber: "desc" },
  });

  const next = (lastVersion?.versionNumber ?? 0) + 1;

  const v = await prisma.contentVersion.create({
    data: {
      contentId: content.id,
      versionNumber: next,
      data: JSON.stringify(doc),
      createdById: user!.id,
    },
  });

  await prisma.content.update({
    where: { id: content.id },
    data: {
      slug: doc?.meta?.slug ?? content.slug,
      title: doc?.meta?.title ?? content.title,
      summary: doc?.meta?.summary ?? content.summary,
      channel: doc?.meta?.channel ?? content.channel,
      draftVersionId: v.id,
      status: "draft",
      updatedById: user!.id,
    },
  });

  return NextResponse.json({ version: next });
}

