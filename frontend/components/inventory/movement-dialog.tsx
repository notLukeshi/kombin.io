"use client";

import { FormEvent, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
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

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!product) return;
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
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Stock Movement</DialogTitle>
          <DialogDescription>
            {product?.name} · current stock {product?.stock_quantity}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <Label htmlFor="mov-type">Movement type</Label>
            <Select value={type} onValueChange={(v) => setType(v as TransactionType)}>
              <SelectTrigger id="mov-type">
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

          <div className="space-y-1.5">
            <Label htmlFor="mov-qty">Quantity</Label>
            <Input
              id="mov-qty"
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="mov-notes">Notes</Label>
            <Textarea
              id="mov-notes"
              className="h-20 resize-none"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional notes..."
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={saving || !canCreateTransaction(user, type)}>
              {saving ? "Saving..." : "Register"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
