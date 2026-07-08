"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Loader2,
  List,
  ChevronsDown,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  loading: boolean;
  // Pagination props
  pageSize: number;
  totalItems?: number;
  currentPage: number;
  totalPages?: number;
  hasMore: boolean;
  // View mode
  viewMode: "scroll" | "pagination";
  onViewModeChange: (mode: "scroll" | "pagination") => void;
  // Callbacks
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onLoadMore: () => void;
  // Optional
  title?: string;
  showViewToggle?: boolean;
  showFooter?: boolean;
  pageSizeOptions?: number[];
  // Sorting (optional controlled)
  sorting?: SortingState;
  onSortingChange?: React.Dispatch<React.SetStateAction<SortingState>>;
  manualSorting?: boolean;
}

export function DataTable<TData, TValue>({
  columns,
  data,
  loading,
  pageSize,
  totalItems,
  currentPage,
  totalPages,
  hasMore,
  viewMode,
  onViewModeChange,
  onPageChange,
  onPageSizeChange,
  onLoadMore,
  title,
  showViewToggle = true,
  showFooter = true,
  pageSizeOptions = [5, 10, 50],
  sorting: controlledSorting,
  onSortingChange: controlledOnSortingChange,
  manualSorting = false,
}: DataTableProps<TData, TValue>) {
  const [internalSorting, setInternalSorting] = useState<SortingState>([]);
  const sorting = controlledSorting ?? internalSorting;
  const setSorting = controlledOnSortingChange ?? setInternalSorting;
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = useState({});
  // Track container reference for scrolling and auto-loading functionality
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const autoLoadAttemptedRef = useRef<boolean>(false);
  const lastViewModeRef = useRef<"scroll" | "pagination">(viewMode);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    ...(manualSorting ? {} : { getSortedRowModel: getSortedRowModel() }),
    getFilteredRowModel: getFilteredRowModel(),
    manualSorting: manualSorting,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  });
  const atFirstPage = currentPage <= 1;
  const atLastPage = totalPages !== undefined ? currentPage >= totalPages : !hasMore;
  const disablePagination = loading && data.length === 0;
  const canGoBackward = !disablePagination && !atFirstPage;
  const canGoForward = !disablePagination && !atLastPage && hasMore;

  // Handle infinite scroll using onScroll
  const handleScroll = useCallback(() => {
    if (viewMode !== "scroll" || loading || !hasMore) return;
    const container = scrollContainerRef.current;
    if (!container) return;

    const { scrollTop, scrollHeight, clientHeight } = container;
    const percent = (scrollTop + clientHeight) / scrollHeight;
    
    // Trigger load more when approaching bottom of content
    if (percent > 0.8) {
      onLoadMore();
    }
  }, [viewMode, loading, hasMore, onLoadMore]);

  // Manage scroll position based on view mode and page changes
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    
    // Only reset scroll when navigating pages in pagination mode
    // This preserves scroll position during view mode changes
    if (viewMode === "pagination" && lastViewModeRef.current === "pagination") {
      container.scrollTop = 0;
      autoLoadAttemptedRef.current = false;
    }
    
    // Update view mode reference
    lastViewModeRef.current = viewMode;
  }, [currentPage, viewMode]);

  // If content doesn't overflow and there's more to load, try loading once
  useEffect(() => {
    if (viewMode !== "scroll" || loading || !hasMore) return;
    const container = scrollContainerRef.current;
    if (!container) return;
    const { scrollHeight, clientHeight } = container;
    if (scrollHeight <= clientHeight && !autoLoadAttemptedRef.current) {
      autoLoadAttemptedRef.current = true;
      onLoadMore();
    }
  }, [viewMode, data.length, loading, hasMore, onLoadMore]);

  return (
    <Card className="p-1 gap-0">
      {(title || showViewToggle) && (
        <CardHeader className="flex h-16 items-center justify-between py-5 px-4 border-b border-primary/20">
          {title && <CardTitle className="truncate text-base">{title}</CardTitle>}

          {showViewToggle && (
            <div className="flex items-center gap-4 ml-auto">
              <div className="flex items-center gap-2">
                <Button
                  variant={viewMode === "pagination" ? "outline" : "ghost"}
                  size="icon"
                  aria-pressed={viewMode === "pagination"}
                  title="Pagination"
                  onClick={() => viewMode !== "pagination" && onViewModeChange("pagination")}
                  className={viewMode === "pagination" ? "bg-muted text-foreground" : ""}
                >
                  <List className="h-4 w-4" />
                </Button>

                <Button
                  variant={viewMode === "scroll" ? "outline" : "ghost"}
                  size="icon"
                  aria-pressed={viewMode === "scroll"}
                  title="Infinite scroll"
                  onClick={() => viewMode !== "scroll" && onViewModeChange("scroll")}
                  className={viewMode === "scroll" ? "bg-muted text-foreground" : ""}
                >
                  <ChevronsDown className="h-4 w-4" />
                </Button>
              </div>

              {viewMode === "pagination" && (
                <div className="flex items-center gap-2">
                  <Label htmlFor="page-size">Page Size:</Label>
                  <Select
                    value={pageSize.toString()}
                    onValueChange={(value) => onPageSizeChange(parseInt(value))}
                  >
                    <SelectTrigger id="page-size" className="w-24">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {pageSizeOptions.map((size) => (
                        <SelectItem key={size} value={size.toString()}>
                          {size.toLocaleString()}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          )}
        </CardHeader>
      )}

      <CardContent className="p-0 py-2">
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className={viewMode === "scroll" ? "max-h-[70vh] overflow-auto" : ""}
        >
          {/* Table without key prop to prevent unnecessary re-renders */}
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((hg) => (
                <TableRow key={hg.id}>
                  {hg.headers.map((header) => (
                    <TableHead
                      key={header.id}
                      className="text-center"
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>

            <TableBody>
              {loading && data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-24 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Loading...
                    </div>
                  </TableCell>
                </TableRow>
              ) : table.getRowModel().rows?.length ? (
                <>
                  {table.getRowModel().rows.map((row) => (
                    <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                      {row.getVisibleCells().map((cell) => (
                        <TableCell
                          key={cell.id}
                          className={
                            cell.column.id === "Actions"
                              ? "text-center flex items-center justify-center gap-2"
                              : cell.column.id === "ASIN" || cell.column.id === "ID"
                              ? "text-left"
                              : "text-center"
                          }
                        >
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}

                  {viewMode === "scroll" && loading && (
                    <TableRow>
                      <TableCell colSpan={columns.length} className="h-12 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Loading more...
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </>
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-24 text-center">
                    No results.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {viewMode === "pagination" && showFooter && (
          <div className="flex items-center justify-between px-4 py-4 border-t">
            <div className="text-sm text-muted-foreground">
              {totalItems !== undefined && (
                <span>
                  {(() => {
                    const start = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
                    const end = totalItems === 0 ? 0 : Math.min(currentPage * pageSize, totalItems);
                    return (
                      <>Showing {start} to {end} of {totalItems.toLocaleString()} items</>
                    );
                  })()}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button aria-label="First page" variant="outline" size="icon" onClick={() => onPageChange(1)} disabled={!canGoBackward}>
                <ChevronsLeft className="h-4 w-4" />
              </Button>

              <Button aria-label="Previous page" variant="outline" size="icon" onClick={() => onPageChange(Math.max(1, currentPage - 1))} disabled={!canGoBackward}>
                <ChevronLeft className="h-4 w-4" />
              </Button>

              <div className="flex items-center gap-1">
                <span className="text-sm">Page {currentPage} {totalPages && `of ${totalPages}`}</span>
              </div>

              <Button aria-label="Next page" variant="outline" size="icon" onClick={() => onPageChange(currentPage + 1)} disabled={!canGoForward}>
                <ChevronRight className="h-4 w-4" />
              </Button>

              {totalPages && (
                <Button aria-label="Last page" variant="outline" size="icon" onClick={() => onPageChange(totalPages)} disabled={!canGoForward}>
                  <ChevronsRight className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        )}

        {viewMode === "scroll" && (
          <div className="flex items-center justify-center px-4 py-4 border-t text-sm text-muted-foreground">
            {hasMore ? (
              <span>Scroll down to load more items...</span>
            ) : (
              <span>
                All items loaded ({(totalItems ?? data.length).toLocaleString()} total)
              </span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
