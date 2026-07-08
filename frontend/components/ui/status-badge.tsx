import { cn } from "@/lib/utils";
import type { TransactionType } from "@/types/domain";

export function StockBadge({ stock, className }: { stock: number; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        stock <= 0 && "border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400",
        stock > 0 && stock <= 10 && "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400",
        stock > 10 && "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
        className,
      )}
    >
      {stock <= 0 ? "Out" : stock <= 10 ? "Low" : "In stock"}
    </span>
  );
}

export function MovementBadge({ type, className }: { type: TransactionType; className?: string }) {
  const cls: Record<TransactionType, string> = {
    sold:       "border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400",
    restock:    "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    damaged:    "border-orange-500/30 bg-orange-500/10 text-orange-600 dark:text-orange-400",
    adjustment: "border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-400",
    return:     "border-violet-500/30 bg-violet-500/10 text-violet-600 dark:text-violet-400",
  };
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize", cls[type], className)}>
      {type}
    </span>
  );
}
