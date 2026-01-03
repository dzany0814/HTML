import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUser } from "@/app/lib/auth/session";
import { requirePermission } from "@/app/lib/auth/permissions";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  requirePermission(user, "content:edit");

  const { id } = await params;
  const tpl = await prisma.newsTemplate.findUnique({ where: { id } });
  
  if (!tpl) {
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  }

  return NextResponse.json({ 
    tpl: {
      ...tpl,
      allowedBlocks: JSON.parse(tpl.allowedBlocks || "[]"),
      metaSchema: JSON.parse(tpl.metaSchema || "{}"),
      defaultDoc: JSON.parse(tpl.defaultDoc || "{}"),
    }
  });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  requirePermission(user, "content:edit");

  const { id } = await params;
  const body = await req.json();
  
  const updated = await prisma.newsTemplate.update({
    where: { id },
    data: {
      name: body.name,
      description: body.description,
      allowedBlocks: JSON.stringify(body.allowedBlocks),
      metaSchema: JSON.stringify(body.metaSchema),
      defaultDoc: JSON.stringify(body.defaultDoc),
    },
  });

  return NextResponse.json({ updated });
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  requirePermission(user, "content:edit");

  const { id } = await params;
  await prisma.newsTemplate.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

