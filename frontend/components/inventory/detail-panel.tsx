"use client";

import { Edit, Package, Repeat2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { StockBadge } from "@/components/ui/status-badge";
import { yen } from "@/lib/format";
import { canManageProducts } from "@/lib/rbac";
import type { Product, User } from "@/types/domain";

type Props = {
  product: Product | null;
  user: User | null;
  onClose: () => void;
  onEdit: () => void;
  onMovement: () => void;
};

export function DetailPanel({ product, user, onClose, onEdit, onMovement }: Props) {
  if (!product) return null;

  return (
    <div className="flex h-full flex-col bg-background">
      <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-background px-4 py-3.5">
        <h2 className="text-base font-semibold">Product Details</h2>
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        <div className="relative flex h-52 items-center justify-center overflow-hidden rounded-xl bg-muted/30">
          {product.image_url ? (
            <>
              {/* Blurred background fill based on the image itself */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={product.image_url}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-md"
              />
              {/* Foreground image: full, uncropped, original proportions */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={product.image_url}
                alt={product.name}
                className="relative z-10 h-full w-full object-contain"
              />
            </>
          ) : (
            <Package className="h-14 w-14 text-muted-foreground/30" />
          )}
        </div>

        <div>
          <p className="font-mono text-xs tracking-wide text-muted-foreground">{product.jan_code}</p>
          <h3 className="mt-1 text-lg font-bold">{product.name}</h3>
          {product.description && (
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{product.description}</p>
          )}
        </div>

        <Separator />

        <div className="overflow-hidden rounded-xl border">
          {(
            [
              ["Category", product.category_name],
              ["Price", yen(product.price_yen)],
              ["Stock", String(product.stock_quantity)],
              ["Status", <StockBadge key="s" stock={product.stock_quantity} />],
              ["Active", product.is_active ? "Yes" : "No"],
            ] as [string, React.ReactNode][]
          ).map(([label, value]) => (
            <div
              key={label}
              className="flex items-center justify-between border-b border-border/50 px-3 py-2.5 last:border-b-0"
            >
              <span className="text-sm text-muted-foreground">{label}</span>
              <span className="text-sm font-semibold">{value}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2 border-t p-4">
        <Button className="w-full" onClick={onMovement}>
          <Repeat2 className="h-4 w-4" /> Stock Movement
        </Button>
        <Button className="w-full" variant="outline" disabled={!canManageProducts(user)} onClick={onEdit}>
          <Edit className="h-4 w-4" /> Edit Product
        </Button>
      </div>
    </div>
  );
}
