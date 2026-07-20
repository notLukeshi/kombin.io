"use client";

import { Package } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { StockBadge } from "@/components/ui/status-badge";
import { cn } from "@/lib/utils";
import { yen } from "@/lib/format";
import type { Product } from "@/types/domain";

type ProductCardProps = {
  product: Product;
  active: boolean;
  onClick: (product: Product) => void;
};

export function ProductCard({ product, active, onClick }: ProductCardProps) {
  return (
    <button onClick={() => onClick(product)} className="group w-full text-left">
      <Card
        className={cn(
          "overflow-hidden gap-0 py-0 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl",
          active && "ring-2 ring-[var(--konbini-accent)] shadow-lg"
        )}
      >
        <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-muted/30">
          {product.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.image_url}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
            />
          ) : (
            <Package className="h-10 w-10 text-muted-foreground/40 transition-transform duration-200 group-hover:scale-110" />
          )}
          <div className="absolute right-1.5 top-1.5 z-10">
            <StockBadge stock={product.stock_quantity} />
          </div>
        </div>
        <CardContent className="p-2.5">
          <p className="font-mono text-[10px] tracking-wide text-muted-foreground">{product.jan_code}</p>
          <h3 className="mt-0.5 line-clamp-1 text-sm font-semibold">{product.name}</h3>
          <div className="mt-1.5 flex items-center justify-between gap-1">
            <span className="text-sm font-bold tabular-nums">{yen(product.price_yen)}</span>
            <span className="rounded-full border border-border/60 bg-muted/50 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
              {product.category_name}
            </span>
          </div>
          <div className="mt-1.5 flex items-center justify-between border-t border-border/40 pt-1.5">
            <span className="text-xs text-muted-foreground">Stock</span>
            <span className="text-lg font-black tabular-nums">{product.stock_quantity}</span>
          </div>
        </CardContent>
      </Card>
    </button>
  );
}
