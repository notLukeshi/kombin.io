"use client";

import { Download, Plus, Search, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/components/auth-provider";
import { DetailPanel } from "@/components/inventory/detail-panel";
import { MovementDialog } from "@/components/inventory/movement-dialog";
import { ProductCard } from "@/components/inventory/product-card";
import { ProductDialog } from "@/components/inventory/product-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { exportCsv } from "@/lib/format";
import { canManageProducts } from "@/lib/rbac";
import type { Category, Product } from "@/types/domain";

const LOW_STOCK = 10;
const STATUSES = ["active", "inactive", "all"] as const;
type StatusFilter = (typeof STATUSES)[number];

export default function ProductsPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selected, setSelected] = useState<Product | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("active");
  const [loading, setLoading] = useState(true);
  const [productDialogOpen, setProductDialogOpen] = useState(false);
  const [movementOpen, setMovementOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ search: query, status, limit: "250", offset: "0" });
      const [productData, categoryData] = await Promise.all([api.products(params), api.categories()]);
      setProducts(productData.items);
      setCategories(categoryData);
      setSelected((prev) => productData.items.find((item) => item.id === prev?.id) ?? null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load inventory");
    } finally {
      setLoading(false);
    }
  }, [query, status]);

  useEffect(() => {
    const timeout = setTimeout(load, 180);
    return () => clearTimeout(timeout);
  }, [load]);

  const stats = useMemo(
    () => ({
      total: products.length,
      low: products.filter((p) => p.stock_quantity > 0 && p.stock_quantity <= LOW_STOCK).length,
      out: products.filter((p) => p.stock_quantity <= 0).length,
    }),
    [products],
  );

  const exportProducts = () => {
    exportCsv(
      "konbini-products.csv",
      products.map((p) => ({
        jan_code: p.jan_code,
        name: p.name,
        category: p.category_name,
        price_yen: p.price_yen,
        stock_quantity: p.stock_quantity,
        active: p.is_active,
      })),
    );
  };

  return (
    <div className="flex h-full overflow-hidden">
      {/* Main content column */}
      <section className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Toolbar */}
        <div className="shrink-0 border-b bg-background/70 px-4 py-3 backdrop-blur-sm md:px-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative min-w-0 flex-1 md:max-w-2xl">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="pl-9"
                placeholder="Search name, JAN code, or description..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              {query && (
                <Button variant="ghost" size="sm" onClick={() => setQuery("")}>
                  <X className="h-4 w-4" /> Clear
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={exportProducts}>
                <Download className="h-4 w-4" /> CSV
              </Button>
              <Button
                size="sm"
                disabled={!canManageProducts(user)}
                onClick={() => { setEditingProduct(null); setProductDialogOpen(true); }}
              >
                <Plus className="h-4 w-4" /> Product
              </Button>
            </div>
          </div>

          {/* Status filter chips */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {STATUSES.map((s) => (
              <button
                key={s}
                onClick={() => setStatus(s)}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-semibold capitalize transition-colors",
                  status === s
                    ? "bg-[var(--konbini-accent)] text-white"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                )}
              >
                {s}
              </button>
            ))}
            <span className="ml-auto text-xs text-muted-foreground">
              {stats.total} products · {stats.low} low · {stats.out} out
            </span>
          </div>
        </div>

        {/* Grid */}
        <div className="min-h-0 flex-1 overflow-y-auto p-4 md:p-6">
          {loading ? (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-[repeat(auto-fill,minmax(210px,1fr))]">
              {Array.from({ length: 10 }).map((_, i) => (
                <Skeleton key={i} className="aspect-[4/3] rounded-xl" />
              ))}
            </div>
          ) : products.length ? (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-[repeat(auto-fill,minmax(210px,1fr))]">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  active={selected?.id === product.id}
                  onClick={setSelected}
                />
              ))}
            </div>
          ) : (
            <div className="flex h-full items-center justify-center">
              <div className="text-center">
                <p className="text-lg font-semibold">No products found</p>
                <p className="mt-1 text-sm text-muted-foreground">Adjust filters or create the first konbini product.</p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Desktop detail panel */}
      <AnimatePresence>
        {selected && (
          <motion.aside
            key="detail"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 400, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            className="hidden h-full shrink-0 overflow-hidden border-l md:block"
          >
            <div className="h-full w-[400px]">
              <DetailPanel
                product={selected}
                user={user}
                onClose={() => setSelected(null)}
                onMovement={() => setMovementOpen(true)}
                onEdit={() => { setEditingProduct(selected); setProductDialogOpen(true); }}
              />
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Mobile full-screen detail panel */}
      <AnimatePresence>
        {selected && (
          <motion.div
            key="detail-mobile"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            className="fixed inset-0 z-40 bg-background md:hidden"
          >
            <DetailPanel
              product={selected}
              user={user}
              onClose={() => setSelected(null)}
              onMovement={() => setMovementOpen(true)}
              onEdit={() => { setEditingProduct(selected); setProductDialogOpen(true); }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dialogs */}
      <ProductDialog
        key={editingProduct?.id ?? "new"}
        open={productDialogOpen}
        product={editingProduct}
        categories={categories}
        user={user}
        onClose={() => setProductDialogOpen(false)}
        onSaved={() => { setProductDialogOpen(false); load(); }}
      />
      <MovementDialog
        product={movementOpen ? selected : null}
        user={user}
        onClose={() => setMovementOpen(false)}
        onSaved={() => { setMovementOpen(false); load(); }}
      />
    </div>
  );
}
