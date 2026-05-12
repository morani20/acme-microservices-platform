import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { Loader2, Package, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Textarea } from "@/components/ui/Textarea";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatusBadge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/Empty";
import { ErrorState } from "@/components/ui/ErrorState";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import {
  useCreateProduct,
  useDeleteProduct,
  useProducts,
  useUpdateProduct,
  type Product,
  type ProductInput,
} from "@/api/products";
import { formatCurrency, formatNumber } from "@/lib/utils";

export function ProductsPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState<Product | null>(null);
  const [creating, setCreating] = useState(false);

  const { data, isLoading, isError, refetch } = useProducts({ search, page, size: 12 });
  const create = useCreateProduct();
  const update = useUpdateProduct();
  const remove = useDeleteProduct();

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const input: ProductInput = {
      name: String(fd.get("name")),
      description: String(fd.get("description") || ""),
      category: String(fd.get("category")),
      price: Number(fd.get("price")),
      stock: Number(fd.get("stock")),
      status: String(fd.get("status") || "ACTIVE"),
    };
    try {
      if (editing) {
        await update.mutateAsync({ id: editing.id, input });
        toast.success("Product updated");
        setEditing(null);
      } else {
        await create.mutateAsync(input);
        toast.success("Product created");
        setCreating(false);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    }
  };

  const open = creating || editing !== null;
  const close = () => {
    setCreating(false);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catalog"
        title="Products"
        description="Browse, edit, or archive every product in the catalog. Backed by the product-service Postgres database."
        actions={
          <Button onClick={() => setCreating(true)}>
            <Plus className="h-4 w-4" /> New product
          </Button>
        }
      />

      <Card className="p-4">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by name or category…"
            className="pl-10"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
          />
        </div>
      </Card>

      {isError && <ErrorState onRetry={() => refetch()} />}

      {!isError && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading &&
            Array.from({ length: 6 }).map((_, i) => (
              <Card key={i}>
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="mt-3 h-3 w-full" />
                <Skeleton className="mt-2 h-3 w-1/2" />
                <Skeleton className="mt-6 h-8 w-full" />
              </Card>
            ))}

          {!isLoading &&
            data?.content.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <Card className="group h-full transition-all hover:-translate-y-0.5 hover:shadow-glow">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-[11px] uppercase tracking-widest text-muted-foreground">
                        {product.category}
                      </div>
                      <div className="mt-1 truncate font-display text-base font-semibold">
                        {product.name}
                      </div>
                    </div>
                    <StatusBadge status={product.status} />
                  </div>
                  <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">
                    {product.description}
                  </p>
                  <div className="mt-5 flex items-baseline justify-between">
                    <div>
                      <div className="font-display text-2xl font-semibold">
                        {formatCurrency(product.price)}
                      </div>
                      <div className="text-[11px] uppercase tracking-widest text-muted-foreground">
                        {formatNumber(product.stock)} in stock
                      </div>
                    </div>
                    <div className="flex gap-1.5 opacity-0 transition-opacity group-hover:opacity-100">
                      <Button variant="ghost" size="icon" onClick={() => setEditing(product)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground hover:text-destructive"
                        onClick={async () => {
                          try {
                            await remove.mutateAsync(product.id);
                            toast.success("Product removed");
                          } catch (err) {
                            toast.error(err instanceof Error ? err.message : "Delete failed");
                          }
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
        </div>
      )}

      {!isError && !isLoading && data?.content.length === 0 && (
        <EmptyState icon={Package} title="No products" description="Add a product to populate the catalog." />
      )}

      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div>
            Page {data.number + 1} of {data.totalPages}
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" disabled={data.first} onClick={() => setPage((p) => Math.max(0, p - 1))}>
              Previous
            </Button>
            <Button variant="secondary" size="sm" disabled={data.last} onClick={() => setPage((p) => p + 1)}>
              Next
            </Button>
          </div>
        </div>
      )}

      <Dialog open={open} onOpenChange={(v) => !v && close()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit product" : "New product"}</DialogTitle>
            <DialogDescription>
              {editing ? "Adjust the product details." : "Add a product to the catalog."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="name">Name</Label>
              <Input id="name" name="name" defaultValue={editing?.name} required />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" name="description" defaultValue={editing?.description} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="category">Category</Label>
                <Input id="category" name="category" defaultValue={editing?.category} required />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="status">Status</Label>
                <Input id="status" name="status" defaultValue={editing?.status ?? "ACTIVE"} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="price">Price (USD)</Label>
                <Input id="price" name="price" type="number" min={0} step="0.01" defaultValue={editing?.price} required />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="stock">Stock</Label>
                <Input id="stock" name="stock" type="number" min={0} defaultValue={editing?.stock ?? 0} required />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={close}>
                Cancel
              </Button>
              <Button type="submit" disabled={create.isPending || update.isPending}>
                {(create.isPending || update.isPending) && <Loader2 className="h-4 w-4 animate-spin" />}
                {editing ? "Save changes" : "Create product"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
