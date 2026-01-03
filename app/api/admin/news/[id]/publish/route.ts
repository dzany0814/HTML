import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUser } from "@/app/lib/auth/session";
import { requirePermission } from "@/app/lib/auth/permissions";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  requirePermission(user, "content:edit");

  const { id } = await params;
  const content = await prisma.content.findUnique({ where: { id } });
  
  if (!content?.draftVersionId) {
    return NextResponse.json({ error: "没有草稿版本" }, { status: 400 });
  }

  await prisma.content.update({
    where: { id },
    data: { 
      status: "published", 
      publishedVersionId: content.draftVersionId,
      publishedById: user!.id,
      publishedAt: new Date(),
    },
  });

  return NextResponse.json({ ok: true });
}

