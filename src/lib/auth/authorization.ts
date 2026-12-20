
import "server-only";

import { redirect } from "next/navigation";

import { getSession } from "@/lib/auth/session";
import type { AuthenticatedUser, Role } from "@/types";

export async function requireAuth(): Promise<AuthenticatedUser> {
  const user = await getSession();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export async function requireRole(
  requiredRole: Role
): Promise<AuthenticatedUser> {
  const user = await requireAuth();

  if (user.role !== requiredRole) {
    redirect("/403");
  }

  return user;
}
