import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUser } from "@/app/lib/auth/session";
import { requirePermission } from "@/app/lib/auth/permissions";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  requirePermission(user, "content:edit");

  const { templateId, templateKey } = await req.json();
  
  let tpl;
  if (templateId) {
    tpl = await prisma.newsTemplate.findUnique({ where: { id: templateId } });
  } else if (templateKey) {
    tpl = await prisma.newsTemplate.findUnique({ where: { key: templateKey } });
  }
  if (!tpl) return NextResponse.json({ error: "模板不存在" }, { status: 404 });

  const doc = JSON.parse(tpl.defaultDoc || "{}");
  const slug = doc?.meta?.slug;
  if (!slug) return NextResponse.json({ error: "模板 defaultDoc.meta.slug 缺失" }, { status: 400 });

  const content = await prisma.content.create({
    data: {
      type: "news",
      slug,
      title: doc?.meta?.title || "新资讯",
      channel: doc?.meta?.channel ?? "news",
      status: "draft",
      createdById: user!.id,
      updatedById: user!.id,
    },
  });

  const v1 = await prisma.contentVersion.create({
    data: {
      contentId: content.id,
      versionNumber: 1,
      data: JSON.stringify(doc),
      createdById: user!.id,
    },
  });

  await prisma.content.update({
    where: { id: content.id },
    data: { draftVersionId: v1.id },
  });

  return NextResponse.json({ content: { id: content.id, slug: content.slug } });
}

