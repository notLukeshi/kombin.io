"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Download, Search } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth-provider";
import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MovementBadge } from "@/components/ui/status-badge";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { dateTime, exportCsv } from "@/lib/format";
import { canViewTransactions } from "@/lib/rbac";
import type { Transaction, TransactionType } from "@/types/domain";

const TYPE_FILTERS = ["all", "sold", "restock", "return", "damaged", "adjustment"] as const;
type TypeFilter = (typeof TYPE_FILTERS)[number];

const PAGE_SIZE_OPTIONS = [25, 50, 100];
const DEFAULT_PAGE_SIZE = 25;

const columns: ColumnDef<Transaction>[] = [
  {
    accessorKey: "transaction_date",
    header: "Date",
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-muted-foreground text-xs">
        {dateTime(row.getValue("transaction_date"))}
      </span>
    ),
  },
  {
    accessorKey: "transaction_type",
    header: "Type",
    cell: ({ row }) => <MovementBadge type={row.getValue("transaction_type")} />,
  },
  {
    accessorKey: "quantity",
    header: "Qty",
    cell: ({ row }) => (
      <span className="font-bold tabular-nums">{row.getValue<number>("quantity")}</span>
    ),
  },
  {
    accessorKey: "product_name",
    header: "Product",
    cell: ({ row }) => (
      <span className="font-medium">{row.getValue("product_name")}</span>
    ),
  },
  {
    accessorKey: "jan_code",
    header: "JAN",
    cell: ({ row }) => (
      <span className="font-mono text-xs text-muted-foreground">{row.getValue("jan_code")}</span>
    ),
  },
  {
    accessorKey: "staff_name",
    header: "Staff",
    cell: ({ row }) => {
      const t = row.original;
      return (
        <span>
          <span className="font-medium">{t.staff_name}</span>
          <span className="ml-1.5 text-xs text-muted-foreground">{t.role_name}</span>
        </span>
      );
    },
  },
  {
    accessorKey: "notes",
    header: "Notes",
    cell: ({ row }) => (
      <span className="text-muted-foreground text-sm">{row.getValue<string | null>("notes") || "—"}</span>
    ),
  },
];

export default function TransactionsPage() {
  const { user } = useAuth();
  const [all, setAll] = useState<Transaction[]>([]);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  const [viewMode, setViewMode] = useState<"scroll" | "pagination">("pagination");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  const offset = useMemo(() => (currentPage - 1) * pageSize, [currentPage, pageSize]);
  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / pageSize)), [total, pageSize]);
  const hasMore = useMemo(() => currentPage < totalPages, [currentPage, totalPages]);

  const load = useCallback(async (append = false) => {
    if (!canViewTransactions(user)) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({
        search: query,
        limit: String(pageSize),
        offset: String(append ? all.length : offset),
      });
      if (typeFilter !== "all") params.set("transaction_type", typeFilter);
      const data = await api.transactions(params);
      setAll((prev) => (append ? [...prev, ...data.items] : data.items));
      setTotal(data.total);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load transactions");
    } finally {
      setLoading(false);
    }
  }, [query, typeFilter, user, pageSize, offset, all.length]);

  useEffect(() => {
    setCurrentPage(1);
    setAll([]);
  }, [query, typeFilter, pageSize]);

  useEffect(() => {
    const t = setTimeout(() => load(false), 180);
    return () => clearTimeout(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, typeFilter, currentPage, pageSize]);

  const handleLoadMore = useCallback(() => {
    if (hasMore && !loading) load(true);
  }, [hasMore, loading, load]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    setAll([]);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
    setAll([]);
  };

  const exportRows = () => {
    exportCsv("konbini-transactions.csv", all.map((t) => ({
      id: t.id,
      date: t.transaction_date,
      type: t.transaction_type,
      quantity: t.quantity,
      jan_code: t.jan_code,
      product: t.product_name,
      staff: t.staff_name,
      role: t.role_name,
      notes: t.notes,
    })));
  };

  if (!canViewTransactions(user)) {
    return (
      <div className="grid h-full place-items-center p-4 text-center">
        <div className="max-w-md space-y-2 rounded-2xl border bg-card p-8 shadow">
          <h1 className="text-xl font-bold">Transaction history is restricted</h1>
          <p className="text-sm text-muted-foreground">
            Clerks can register product movements, but only Managers and Admins can view or export the ledger.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Toolbar */}
      <div className="shrink-0 border-b bg-background/70 px-4 py-3 backdrop-blur-sm md:px-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative min-w-0 flex-1 md:max-w-2xl">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search product, JAN, or notes..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={exportRows}>
              <Download className="h-4 w-4" /> CSV
            </Button>
          </div>
        </div>

        {/* Type filter chips */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {TYPE_FILTERS.map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-semibold capitalize transition-colors",
                typeFilter === t
                  ? "bg-[var(--konbini-accent)] text-white"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              )}
            >
              {t}
            </button>
          ))}
          <span className="ml-auto text-xs text-muted-foreground">{total} records</span>
        </div>
      </div>

      {/* DataTable */}
      <div className="min-h-0 flex-1 overflow-auto p-4 md:p-6">
        <DataTable
          columns={columns}
          data={all}
          loading={loading}
          title="Transaction Ledger"
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          pageSize={pageSize}
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={total}
          hasMore={hasMore}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          onLoadMore={handleLoadMore}
          pageSizeOptions={PAGE_SIZE_OPTIONS}
          showViewToggle
          showFooter
        />
      </div>
    </div>
  );
}
