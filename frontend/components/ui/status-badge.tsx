import { cn } from "@/lib/utils";
import type { TransactionType } from "@/types/domain";

export function StockBadge({ stock, className }: { stock: number; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold shadow-sm",
        stock <= 0 &&
          "border-red-700 bg-red-600 text-white dark:border-red-400 dark:bg-red-500",
        stock > 0 &&
          stock <= 10 &&
          "border-amber-700 bg-amber-600 text-white dark:border-amber-400 dark:bg-amber-500",
        stock > 10 &&
          "border-emerald-700 bg-emerald-600 text-white dark:border-emerald-400 dark:bg-emerald-500",
        className,
      )}
    >
      {stock <= 0 ? "Out" : stock <= 10 ? "Low" : "In stock"}
    </span>
  );
}

export function MovementBadge({ type, className }: { type: TransactionType; className?: string }) {
  const cls: Record<TransactionType, string> = {
    sold:       "border-red-500/40 bg-red-500/20 text-red-800 dark:bg-red-500/20 dark:text-red-200",
    restock:    "border-emerald-500/40 bg-emerald-500/20 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200",
    damaged:    "border-orange-500/40 bg-orange-500/20 text-orange-800 dark:bg-orange-500/20 dark:text-orange-200",
    adjustment: "border-blue-500/40 bg-blue-500/20 text-blue-800 dark:bg-blue-500/20 dark:text-blue-200",
    return:     "border-violet-500/40 bg-violet-500/20 text-violet-800 dark:bg-violet-500/20 dark:text-violet-200",
  };
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize shadow-sm", cls[type], className)}>
      {type}
    </span>
  );
}
