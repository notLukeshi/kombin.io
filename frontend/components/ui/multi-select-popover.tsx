"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { CheckIcon, ChevronDownIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type MultiSelectPopoverProps<TItem, TValue extends string | number> = {
  items: TItem[];
  value: TValue[];
  onChange: (value: TValue[]) => void;
  getValue: (item: TItem) => TValue;
  renderItem: (item: TItem) => ReactNode;
  placeholder?: string;
  allLabel?: string;
  selectedLabel?: (count: number, total: number) => string;
  disabled?: boolean;
  className?: string;
  contentClassName?: string;
};

export function MultiSelectPopover<TItem, TValue extends string | number>({
  items,
  value,
  onChange,
  getValue,
  renderItem,
  placeholder = "Select items",
  allLabel = "items",
  selectedLabel,
  disabled,
  className,
  contentClassName,
}: MultiSelectPopoverProps<TItem, TValue>) {
  const [open, setOpen] = useState(false);
  const selectedMap = useMemo(() => new Set(value), [value]);
  const allValues = useMemo(() => items.map(getValue), [items, getValue]);
  const allSelected = allValues.length > 0 && value.length === allValues.length;

  const triggerLabel =
    value.length === 0
      ? placeholder
      : allSelected
        ? `All ${allLabel} (${allValues.length})`
        : selectedLabel?.(value.length, allValues.length) ?? `${value.length} selected`;

  const toggleValue = (nextValue: TValue) => {
    const next = new Set(selectedMap);
    if (next.has(nextValue)) next.delete(nextValue);
    else next.add(nextValue);
    onChange(Array.from(next));
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          className={cn(
            "border-input data-[placeholder]:text-muted-foreground [&_svg:not([class*='text-'])]:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:bg-input/30 dark:hover:bg-input/50 flex h-8 min-w-44 items-center justify-between gap-2 rounded-md border bg-muted/40 px-3 py-2 text-sm whitespace-nowrap shadow-xs transition-[color,box-shadow] outline-none hover:bg-muted/70 focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50",
            className,
          )}
        >
          <span className="line-clamp-1">{triggerLabel}</span>
          <ChevronDownIcon className="size-4 opacity-50" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className={cn("min-w-[var(--radix-popover-trigger-width)] w-[var(--radix-popover-trigger-width)] p-1", contentClassName)}
      >
        <div className="max-h-64 overflow-auto">
          <Button
            type="button"
            variant="outline"
            onClick={() => onChange(allSelected ? [] : allValues)}
            className="relative mx-auto my-2 flex w-11/12 cursor-pointer items-center justify-center gap-2 px-4 py-2 hover:bg-muted/70"
          >
            {allSelected ? "Deselect all" : "Select all"}
          </Button>
          {items.map((item) => {
            const itemValue = getValue(item);
            return (
              <button
                type="button"
                key={String(itemValue)}
                onClick={() => toggleValue(itemValue)}
                className="focus:bg-accent focus:text-accent-foreground relative flex w-full cursor-pointer items-center gap-2 rounded-sm py-2 pr-8 pl-2 text-sm outline-hidden select-none transition hover:bg-muted/70"
              >
                {renderItem(item)}
                {selectedMap.has(itemValue) ? (
                  <span className="absolute right-2 flex size-3.5 items-center justify-center">
                    <CheckIcon className="size-4" />
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
