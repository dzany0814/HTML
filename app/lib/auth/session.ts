import { cookies } from "next/headers";
import { prisma } from "@/app/lib/prisma";
import { verifySession } from "@/app/lib/auth/jwt";

export const SESSION_COOKIE = "amazon_hub_session";

export type CurrentUser = {
  id: string;
  email: string;
  name: string | null;
  teamId: string | null;
  roles: string[];        // role keys
  permissions: string[];  // permission keys
};

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  try {
    const decoded = await verifySession(token);
    const userId = decoded.sub;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        roles: {
          include: {
            role: {
              include: {
                permissions: { include: { permission: true } },
              },
            },
          },
        },
      },
    });

    if (!user || user.status !== "active") return null;

    const roles = user.roles.map((ur) => ur.role.key);
    const permissions = user.roles
      .flatMap((ur) => ur.role.permissions.map((rp) => rp.permission.key))
      .filter(Boolean);

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      teamId: user.teamId,
      roles: Array.from(new Set(roles)),
      permissions: Array.from(new Set(permissions)),
    };
  } catch {
    return null;
  }
}

