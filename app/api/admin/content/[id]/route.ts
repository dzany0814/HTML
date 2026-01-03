import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUser } from "@/app/lib/auth/session";
import { requirePermission, canAccessContentScope } from "@/app/lib/auth/permissions";

export async function GET(
  _: Request, 
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    requirePermission(user, "content:edit");

    const { id } = await params;
    const content = await prisma.content.findUnique({
      where: { id },
      include: {
        versions: { 
          orderBy: { versionNumber: "desc" }, 
          take: 30, 
          include: { createdBy: { select: { email: true, name: true } } } 
        },
        reviewTasks: { 
          orderBy: { createdAt: "desc" }, 
          take: 10, 
          include: { fromVersion: true } 
        },
        publishedVersion: true,
      },
    });
    
    if (!content) {
      return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    }

    if (!canAccessContentScope(user!, content.ownerTeamId)) {
      return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
    }

    return NextResponse.json({ content });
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

