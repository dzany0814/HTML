import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUser } from "@/app/lib/auth/session";
import { requirePermission } from "@/app/lib/auth/permissions";

export async function GET() {
  try {
    const user = await getCurrentUser();
    requirePermission(user, "content:review");

    const tasks = await prisma.reviewTask.findMany({
      where: { status: "pending" },
      orderBy: { createdAt: "desc" },
      take: 200,
      include: {
        content: true,
        fromVersion: true,
      },
    });

    return NextResponse.json({ items: tasks });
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

