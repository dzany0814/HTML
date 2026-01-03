import type { CurrentUser } from "@/app/lib/auth/session";

export function hasRole(user: CurrentUser, roleKey: string) {
  return user.roles.includes(roleKey);
}

export function hasPermission(user: CurrentUser, permKey: string) {
  if (hasRole(user, "admin")) return true;
  return user.permissions.includes(permKey);
}

/** Scope：默认"同团队可编辑"，admin 全放行 */
export function canAccessContentScope(
  user: CurrentUser,
  contentOwnerTeamId: string | null
) {
  if (hasRole(user, "admin")) return true;
  if (!contentOwnerTeamId) return false;
  return !!user.teamId && user.teamId === contentOwnerTeamId;
}

export function requirePermission(user: CurrentUser | null, permKey: string) {
  if (!user) throw new Error("UNAUTHORIZED");
  if (!hasPermission(user, permKey)) throw new Error("FORBIDDEN");
}

