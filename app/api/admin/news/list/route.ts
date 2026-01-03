import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUser } from "@/app/lib/auth/session";
import { requirePermission } from "@/app/lib/auth/permissions";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  requirePermission(user, "content:edit");

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("search") || "";
  const channel = searchParams.get("channel") || "";
  const status = searchParams.get("status") || "";
  const deleted = searchParams.get("deleted") || "0";

  const list = await prisma.content.findMany({
    where: {
      type: "news",
      deletedAt: deleted === "1" ? { not: null } : null,
      channel: channel ? channel : undefined,
      status: status ? status : undefined,
      OR: q
        ? [
            { slug: { contains: q } },
            { title: { contains: q } },
          ]
        : undefined,
    },
    orderBy: { updatedAt: "desc" },
    take: 200,
    include: { 
      draftVersion: true, 
      publishedVersion: true 
    },
  });

  // Parse version data JSON
  const parsed = list.map(item => ({
    ...item,
    draftVersion: item.draftVersion ? {
      ...item.draftVersion,
      data: JSON.parse(item.draftVersion.data || "{}"),
    } : null,
    publishedVersion: item.publishedVersion ? {
      ...item.publishedVersion,
      data: JSON.parse(item.publishedVersion.data || "{}"),
    } : null,
  }));

  return NextResponse.json({ list: parsed });
}

