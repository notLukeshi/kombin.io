"use client";

import { Download, Plus, Search, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth-provider";
import { DetailPanel } from "@/components/inventory/detail-panel";
import { MovementDialog } from "@/components/inventory/movement-dialog";
import { ProductCard } from "@/components/inventory/product-card";
import { ProductDialog } from "@/components/inventory/product-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MultiSelectPopover } from "@/components/ui/multi-select-popover";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { exportCsv } from "@/lib/format";
import { canManageProducts } from "@/lib/rbac";
import type { Category, Product } from "@/types/domain";

const LOW_STOCK = 10;
const STATUSES = ["active", "inactive", "all"] as const;
const PANEL_WIDTH = 420;

type StatusFilter = (typeof STATUSES)[number];

export default function ProductsPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selected, setSelected] = useState<Product | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("active");
  const [categoryIds, setCategoryIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [productDialogOpen, setProductDialogOpen] = useState(false);
  const [movementOpen, setMovementOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  // Panel animation state: will-change only during the transition, then release
  // the compositor layer so Blink re-rasterizes at integer pixel position.
  // Without this, the panel content stays blurry after the slide-in completes.
  const [panelAnimating, setPanelAnimating] = useState(false);
  const [panelRepaint, setPanelRepaint] = useState(false);

  useEffect(() => {
    if (!selected) return;
    setPanelAnimating(true);
    setPanelRepaint(false);
    const animTimer = setTimeout(() => {
      setPanelAnimating(false);
      // Force a paint invalidation right after the layer is demoted so the
      // browser re-rasterizes the content at the final integer position.
      setPanelRepaint(true);
      requestAnimationFrame(() => setPanelRepaint(false));
    }, 320); // slightly longer than duration-300 to catch the end frame
    return () => clearTimeout(animTimer);
  }, [selected]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ search: query, status, limit: "250", offset: "0" });
      if (categoryIds.length) params.set("category_ids", categoryIds.join(","));
      const [productData, categoryData] = await Promise.all([api.products(params), api.categories()]);
      setProducts(productData.items);
      setCategories(categoryData);
      setSelected((prev) => productData.items.find((item) => item.id === prev?.id) ?? null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load inventory");
    } finally {
      setLoading(false);
    }
  }, [categoryIds, query, status]);

  useEffect(() => {
    const timeout = setTimeout(load, 180);
    return () => clearTimeout(timeout);
  }, [load]);

  const filteredProducts = products;

  const stats = useMemo(
    () => ({
      total: filteredProducts.length,
      low: filteredProducts.filter((product) => product.stock_quantity > 0 && product.stock_quantity <= LOW_STOCK).length,
      out: filteredProducts.filter((product) => product.stock_quantity <= 0).length,
    }),
    [filteredProducts],
  );

  const exportProducts = () => {
    exportCsv(
      "konbini-products.csv",
      filteredProducts.map((product) => ({
        jan_code: product.jan_code,
        name: product.name,
        category: product.category_name,
        price_yen: product.price_yen,
        stock_quantity: product.stock_quantity,
        active: product.is_active,
      })),
    );
  };

  const chipClass = (active: boolean) =>
    cn(
      "h-8 rounded-full border px-3 text-xs font-semibold capitalize transition-colors",
      active
        ? "border-primary/20 bg-[var(--konbini-accent)] text-white shadow-sm"
        : "border-border bg-muted/40 text-muted-foreground hover:bg-muted/70 hover:text-foreground",
    );

  return (
    <div className="flex h-full overflow-hidden">
      <section className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <div className="shrink-0 border-b bg-background/95 shadow-sm backdrop-blur-lg">
          <div className="flex items-center gap-2 border-b border-border/50 px-4 pb-2 pt-2 md:px-6 md:pb-4">
            <div className="relative min-w-0 flex-1 md:max-w-2xl">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="h-9 bg-background pl-9"
                placeholder="Search name, JAN code, or description..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <div className="ml-auto flex shrink-0 items-center gap-1.5 md:gap-2">
              {query && (
                <Button variant="ghost" size="sm" onClick={() => setQuery("")}>
                  <X className="h-4 w-4" />
                  <span className="hidden md:inline">Clear</span>
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={exportProducts}>
                <Download className="h-4 w-4" />
                <span className="hidden md:inline">CSV</span>
              </Button>
              <Button
                size="sm"
                disabled={!canManageProducts(user)}
                onClick={() => {
                  setEditingProduct(null);
                  setProductDialogOpen(true);
                }}
              >
                <Plus className="h-4 w-4" />
                <span className="hidden md:inline">Product</span>
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-border/40 px-4 py-3 md:px-6">
            <FilterLabel>Status</FilterLabel>
            <div className="flex flex-wrap items-center gap-1.5">
              {STATUSES.map((item) => (
                <button key={item} onClick={() => setStatus(item)} className={chipClass(status === item)}>
                  {item}
                </button>
              ))}
            </div>
            <LightDivider />
            <FilterLabel>Category</FilterLabel>
            <MultiSelectPopover
              items={categories}
              value={categoryIds}
              onChange={setCategoryIds}
              getValue={(category) => category.id}
              renderItem={(category) => <span>{category.name}</span>}
              placeholder="All categories"
              allLabel="categories"
              selectedLabel={(count) => `${count} categories`}
              className="w-52"
            />
            <span className="ml-auto shrink-0 text-xs text-muted-foreground">
              {loading ? "Loading products..." : `${stats.total} products · ${stats.low} low stock (<=${LOW_STOCK}) · ${stats.out} out of stock`}
            </span>
          </div>
        </div>

        <div className="relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto p-4 md:p-6" style={{ scrollbarGutter: "stable" }}>
          {loading ? (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-[repeat(auto-fill,minmax(210px,1fr))]">
              {Array.from({ length: 10 }).map((_, index) => (
                <Skeleton key={index} className="aspect-[4/3] rounded-xl" />
              ))}
            </div>
          ) : filteredProducts.length ? (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-[repeat(auto-fill,minmax(210px,1fr))]">
              {filteredProducts.map((product) => (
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
                <p className="mt-1 text-sm text-muted-foreground">
                  Adjust filters or create the first konbini product.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      <aside
        className="hidden h-full min-h-0 shrink-0 overflow-hidden md:block"
        style={{ width: selected ? PANEL_WIDTH : 0 }}
      >
        <div
          className={`h-full overflow-y-auto overscroll-contain border-l bg-background transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${panelAnimating ? "will-change-transform" : ""} ${panelRepaint ? "opacity-[0.999]" : ""} ${selected ? "translate-x-0" : "translate-x-full"}`}
          style={{ width: PANEL_WIDTH }}
        >
          {selected && (
            <DetailPanel
              product={selected}
              user={user}
              onClose={() => setSelected(null)}
              onMovement={() => setMovementOpen(true)}
              onEdit={() => {
                setEditingProduct(selected);
                setProductDialogOpen(true);
              }}
            />
          )}
        </div>
      </aside>

      {selected && (
        <div className="fixed inset-0 z-40 bg-background md:hidden">
          <DetailPanel
            product={selected}
            user={user}
            onClose={() => setSelected(null)}
            onMovement={() => setMovementOpen(true)}
            onEdit={() => {
              setEditingProduct(selected);
              setProductDialogOpen(true);
            }}
          />
        </div>
      )}

      {productDialogOpen && (
        <ProductDialog
          key={editingProduct?.id ?? "new"}
          open={productDialogOpen}
          product={editingProduct}
          categories={categories}
          user={user}
          onClose={() => setProductDialogOpen(false)}
          onSaved={() => {
            setProductDialogOpen(false);
            load();
          }}
        />
      )}
      {movementOpen && (
        <MovementDialog
          product={selected}
          user={user}
          onClose={() => setMovementOpen(false)}
          onSaved={() => {
            setMovementOpen(false);
            load();
          }}
        />
      )}
    </div>
  );
}

function FilterLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="select-none whitespace-nowrap text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
      {children}
    </span>
  );
}

function LightDivider() {
  return <div className="h-4 w-px shrink-0 bg-border/70" />;
}

