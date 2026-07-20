"use client";

import { FormEvent, useState } from "react";
import { toast } from "sonner";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { canCreateTransaction } from "@/lib/rbac";
import { api } from "@/lib/api";
import type { Product, TransactionType, User } from "@/types/domain";

type Props = {
  product: Product | null;
  user: User | null;
  onClose: () => void;
  onSaved: () => void;
};

const TYPES: TransactionType[] = ["sold", "restock", "return", "damaged", "adjustment"];

export function MovementDialog({ product, user, onClose, onSaved }: Props) {
  const [type, setType] = useState<TransactionType>("sold");
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const open = !!product;
  const isAdjustment = type === "adjustment";
  const minQty = isAdjustment ? 0 : 1;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!product || quantity < minQty) return;
    setSaving(true);
    try {
      await api.createTransaction({ product_id: product.id, transaction_type: type, quantity, notes: notes || null });
      toast.success("Stock movement registered");
      onSaved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Movement failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onClose(); }}>
      <DialogContent className="flex max-h-[calc(100dvh-2rem)] max-w-lg flex-col gap-0 overflow-hidden p-0">
        <DialogHeader className="shrink-0 border-b px-6 pt-5 pb-4">
          <DialogTitle>Stock Movement</DialogTitle>
          <DialogDescription>
            {product?.name} · current stock {product?.stock_quantity}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            <div className="space-y-1.5">
              <Label htmlFor="mov-type" className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Movement type
              </Label>
              <Select
                value={type}
                onValueChange={(v) => {
                  const newType = v as TransactionType;
                  setType(newType);
                  setQuantity((prev) => Math.max(newType === "adjustment" ? 0 : 1, prev));
                }}
              >
                <SelectTrigger id="mov-type" className="h-10 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TYPES.map((t) => (
                    <SelectItem key={t} value={t} disabled={!canCreateTransaction(user, t)} className="capitalize">
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {isAdjustment && (
              <div className="flex items-start gap-3 rounded-xl border border-amber-200/60 bg-amber-50/60 p-3 text-xs leading-relaxed text-amber-800 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-300">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  <span className="font-semibold">Adjustment:</span> the entered quantity will become the new stock level for this product. Use 0 when the product is out of stock.
                </span>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="mov-qty" className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                {isAdjustment ? "New stock quantity" : "Quantity"}
              </Label>
              <Input
                id="mov-qty"
                type="number"
                min={minQty}
                value={quantity}
                onChange={(e) => {
                  const value = Number(e.target.value);
                  if (Number.isNaN(value)) return;
                  setQuantity(Math.max(minQty, value));
                }}
                className="h-10"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="mov-notes" className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Notes
              </Label>
              <Textarea
                id="mov-notes"
                className="h-20 resize-none"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional notes..."
              />
            </div>
          </div>

          <DialogFooter className="shrink-0 border-t px-6 py-4">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={saving || !canCreateTransaction(user, type) || quantity < minQty}>
              {saving ? "Saving..." : "Register"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
