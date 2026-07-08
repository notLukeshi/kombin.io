import type { TransactionType, User } from "@/types/domain";

export const POWER = {
  clerk: 10,
  manager: 50,
  admin: 99,
} as const;

export function canManageProducts(user: User | null) {
  return (user?.power_level ?? 0) >= POWER.manager;
}

export function canViewTransactions(user: User | null) {
  return (user?.power_level ?? 0) >= POWER.manager;
}

export function canManageStaff(user: User | null) {
  return (user?.power_level ?? 0) >= POWER.admin;
}

export function canCreateTransaction(user: User | null, type: TransactionType) {
  if (!user) return false;
  if (type === "damaged" || type === "adjustment") return user.power_level >= POWER.manager;
  return user.power_level >= POWER.clerk;
}

export function roleBadgeClass(powerLevel: number) {
  if (powerLevel >= POWER.admin) return "border-red-200 bg-red-50 text-red-700";
  if (powerLevel >= POWER.manager) return "border-amber-200 bg-amber-50 text-amber-700";
  return "border-emerald-200 bg-emerald-50 text-emerald-700";
}
