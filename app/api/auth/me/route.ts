import { NextResponse } from "next/server";
import { getCurrentUser } from "@/app/lib/auth/session";

export async function GET() {
  const user = await getCurrentUser();
  
  if (!user) {
    return NextResponse.json({ user: null });
  }

  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      roles: user.roles,
      permissions: user.permissions,
      isAdmin: user.roles.includes("admin"),
    },
  });
}

