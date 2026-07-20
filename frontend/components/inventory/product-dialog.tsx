"use client";

import { FormEvent, useRef, useState } from "react";
import { toast } from "sonner";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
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
  const [dragging, setDragging] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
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
      <DialogContent className="flex max-h-[calc(100dvh-2rem)] max-w-2xl flex-col gap-0 overflow-hidden p-0">
        <DialogHeader className="shrink-0 border-b px-6 pt-5 pb-4">
          <DialogTitle>{product ? "Edit Product" : "New Product"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={submit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="pd-jan" className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  JAN Code
                </Label>
                <Input
                  id="pd-jan"
                  value={form.jan_code}
                  maxLength={13}
                  placeholder="4901234567890"
                  onChange={(e) => setForm({ ...form, jan_code: e.target.value })}
                  required
                  className="h-10 font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="pd-cat" className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Category
                </Label>
                <Select
                  value={String(form.category_id)}
                  onValueChange={(v) => setForm({ ...form, category_id: Number(v) })}
                >
                  <SelectTrigger id="pd-cat" className="h-10 w-full">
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
                <Label htmlFor="pd-name" className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Product Name
                </Label>
                <Input
                  id="pd-name"
                  value={form.name}
                  placeholder="e.g. Onigiri Salmon"
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  className="h-10"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="pd-price" className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Price (JPY)
                </Label>
                <Input
                  id="pd-price"
                  type="number"
                  min={0}
                  value={form.price_yen}
                  disabled={!canEditPrice}
                  onChange={(e) => setForm({ ...form, price_yen: Number(e.target.value) })}
                  className="h-10"
                />
                {!canEditPrice && (
                  <p className="text-xs text-muted-foreground">Manager+ required to edit price</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="pd-stock" className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Stock Quantity
                </Label>
                <Input
                  id="pd-stock"
                  type="number"
                  min={0}
                  value={form.stock_quantity}
                  onChange={(e) => setForm({ ...form, stock_quantity: Number(e.target.value) })}
                  className="h-10"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="pd-img" className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Product Image
                </Label>
                <input
                  ref={imageInputRef}
                  id="pd-img"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploading}
                  onChange={(e) => {
                    upload(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => imageInputRef.current?.click()}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") imageInputRef.current?.click(); }}
                  onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragging(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file) upload(file);
                  }}
                  className={cn(
                    "relative flex w-full cursor-pointer items-center justify-center overflow-hidden rounded-lg border-2 border-dashed transition-all group",
                    dragging
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50 hover:bg-muted/20",
                    form.image_url ? "h-40" : "h-32"
                  )}
                >
                  {uploading && (
                    <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/80">
                      <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    </div>
                  )}
                  {form.image_url ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={form.image_url}
                        alt="Product preview"
                        className="h-full w-full object-contain p-2"
                        onError={(e) => { e.currentTarget.style.display = "none"; }}
                      />
                      <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="flex items-center gap-1.5 text-xs font-medium text-white">
                          <Upload className="h-4 w-4" /> Replace image
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center text-muted-foreground/60 transition-colors group-hover:text-muted-foreground">
                      <Upload className="mb-1.5 h-6 w-6" />
                      <span className="text-xs font-medium">Drop image or click to upload</span>
                      <span className="mt-0.5 text-[10px]">JPG, PNG, WEBP</span>
                    </div>
                  )}
                </div>
              </div>

              {product && (
                <div className="flex items-center justify-between rounded-md border bg-muted/30 px-3 py-2 sm:col-span-2">
                  <div>
                    <Label htmlFor="pd-active" className="text-sm font-medium">Active product</Label>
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
                <Label htmlFor="pd-desc" className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Description
                </Label>
                <Textarea
                  id="pd-desc"
                  className="h-24 resize-none"
                  value={form.description ?? ""}
                  placeholder="Optional product description..."
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
            </div>
          </div>

          <DialogFooter className="shrink-0 border-t px-6 py-4">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={saving || uploading}>
              {saving ? "Saving..." : uploading ? "Uploading..." : "Save Product"}
            </Button>
          </DialogFooter>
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
