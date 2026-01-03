import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUser } from "@/app/lib/auth/session";
import { requirePermission } from "@/app/lib/auth/permissions";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  requirePermission(user, "content:edit");

  const { id } = await params;
  const item = await prisma.content.findUnique({
    where: { id },
    include: { 
      draftVersion: true, 
      publishedVersion: true,
      versions: {
        orderBy: { versionNumber: "desc" },
        take: 20,
      },
    },
  });

  if (!item) {
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  }

  return NextResponse.json({ 
    item: {
      ...item,
      draftVersion: item.draftVersion ? {
        ...item.draftVersion,
        data: JSON.parse(item.draftVersion.data || "{}"),
      } : null,
      publishedVersion: item.publishedVersion ? {
        ...item.publishedVersion,
        data: JSON.parse(item.publishedVersion.data || "{}"),
      } : null,
      versions: item.versions.map(v => ({
        ...v,
        data: JSON.parse(v.data || "{}"),
      })),
    }
  });
}

