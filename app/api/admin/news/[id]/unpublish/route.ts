import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUser } from "@/app/lib/auth/session";
import { requirePermission } from "@/app/lib/auth/permissions";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  requirePermission(user, "content:edit");

  const { id } = await params;
  await prisma.content.update({
    where: { id },
    data: { 
      status: "draft", 
      publishedVersionId: null,
      publishedAt: null,
    },
  });

  return NextResponse.json({ ok: true });
}

