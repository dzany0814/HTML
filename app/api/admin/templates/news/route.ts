import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUser } from "@/app/lib/auth/session";
import { requirePermission } from "@/app/lib/auth/permissions";

export async function GET() {
  const user = await getCurrentUser();
  requirePermission(user, "content:edit");

  const list = await prisma.newsTemplate.findMany({ orderBy: { updatedAt: "desc" } });
  
  // Parse JSON fields
  const parsed = list.map(t => ({
    ...t,
    allowedBlocks: JSON.parse(t.allowedBlocks || "[]"),
    metaSchema: JSON.parse(t.metaSchema || "{}"),
    defaultDoc: JSON.parse(t.defaultDoc || "{}"),
  }));

  return NextResponse.json({ list: parsed });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  requirePermission(user, "content:edit");

  const body = await req.json();
  const created = await prisma.newsTemplate.create({
    data: {
      key: body.key,
      name: body.name,
      description: body.description ?? "",
      allowedBlocks: JSON.stringify(body.allowedBlocks ?? ["richText", "image", "callout"]),
      metaSchema: JSON.stringify(body.metaSchema ?? { fields: [] }),
      defaultDoc: JSON.stringify(body.defaultDoc),
      createdById: user!.id,
    },
  });

  return NextResponse.json({ created });
}

