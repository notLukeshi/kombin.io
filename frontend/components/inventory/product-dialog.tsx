"use client";

import { FormEvent, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import type { Category, Product, ProductPayload, User } from "@/types/domain";

type ProductDialogProps = {
  open: boolean;
  product: Product | null;
  categories: Category[];
  user: User | null;
  onClose: () => void;
  onSaved: () => void;
};

type ProductForm = ProductPayload & {
  is_active?: boolean;
};

export function ProductDialog({ open, product, categories, user, onClose, onSaved }: ProductDialogProps) {
  const [form, setForm] = useState<ProductForm>(() => initialForm(product, categories));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const canEditPrice = (user?.power_level ?? 0) >= 50;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      if (product) await api.updateProduct(product.id, form);
      else await api.createProduct(form);
      toast.success(product ? "Product updated" : "Product created");
      onSaved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const data = await api.uploadImage(file);
      setForm((prev) => ({ ...prev, image_url: data.image_url }));
      toast.success("Image uploaded");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onClose(); }}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{product ? "Edit Product" : "New Product"}</DialogTitle>
          <DialogDescription>Catalog data, JAN code, MinIO image, and stock baseline.</DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-4 pt-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="pd-jan">JAN Code</Label>
              <Input
                id="pd-jan"
                value={form.jan_code}
                maxLength={13}
                placeholder="4901234567890"
                onChange={(e) => setForm({ ...form, jan_code: e.target.value })}
                required
                className="font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pd-cat">Category</Label>
              <Select
                value={String(form.category_id)}
                onValueChange={(v) => setForm({ ...form, category_id: Number(v) })}
              >
                <SelectTrigger id="pd-cat">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={String(cat.id)}>{cat.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="pd-name">Product Name</Label>
              <Input
                id="pd-name"
                value={form.name}
                placeholder="e.g. Onigiri Salmon"
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pd-price">Price (JPY)</Label>
              <Input
                id="pd-price"
                type="number"
                min={0}
                value={form.price_yen}
                disabled={!canEditPrice}
                onChange={(e) => setForm({ ...form, price_yen: Number(e.target.value) })}
              />
              {!canEditPrice && (
                <p className="text-xs text-muted-foreground">Manager+ required to edit price</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pd-stock">Stock Quantity</Label>
              <Input
                id="pd-stock"
                type="number"
                min={0}
                value={form.stock_quantity}
                onChange={(e) => setForm({ ...form, stock_quantity: Number(e.target.value) })}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="pd-img">Product Image</Label>
              <Input
                id="pd-img"
                type="file"
                accept="image/*"
                disabled={uploading}
                onChange={(e) => upload(e.target.files?.[0])}
                className="cursor-pointer pt-1.5"
              />
              {form.image_url && (
                <p className="text-xs text-emerald-600 dark:text-emerald-400">Image uploaded</p>
              )}
            </div>

            {product && (
              <div className="flex items-center justify-between rounded-md border bg-muted/30 px-3 py-2 sm:col-span-2">
                <div>
                  <Label htmlFor="pd-active">Active product</Label>
                  <p className="text-xs text-muted-foreground">
                    Inactive products stay in history but are hidden from active inventory.
                  </p>
                </div>
                <Switch
                  id="pd-active"
                  checked={form.is_active ?? true}
                  onCheckedChange={(checked) => setForm({ ...form, is_active: checked })}
                />
              </div>
            )}

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="pd-desc">Description</Label>
              <Textarea
                id="pd-desc"
                className="h-24 resize-none"
                value={form.description ?? ""}
                placeholder="Optional product description..."
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={saving || uploading}>
              {saving ? "Saving..." : uploading ? "Uploading..." : "Save Product"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function initialForm(product: Product | null, categories: Category[]): ProductForm {
  if (product) {
    return {
      jan_code: product.jan_code,
      category_id: product.category_id,
      name: product.name,
      price_yen: product.price_yen,
      stock_quantity: product.stock_quantity,
      description: product.description ?? "",
      image_url: product.image_url ?? "",
      is_active: product.is_active,
    };
  }
  return {
    jan_code: "",
    category_id: categories[0]?.id ?? 0,
    name: "",
    price_yen: 0,
    stock_quantity: 0,
    description: "",
    image_url: "",
  };
}
