import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { Loader2, Plus, Search, ShoppingBag, Trash2 } from "lucide-react";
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
  DialogTrigger,
} from "@/components/ui/Dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/Select";
import {
  useCreateOrder,
  useDeleteOrder,
  useOrders,
  useUpdateOrderStatus,
  type OrderInput,
} from "@/api/orders";
import { formatCurrency, formatDate } from "@/lib/utils";

const STATUS_OPTIONS = [
  "PENDING",
  "PAYMENT_PROCESSING",
  "PAID",
  "FULFILLED",
  "PAYMENT_FAILED",
  "CANCELLED",
];

export function OrdersPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);

  const { data, isLoading, isError, refetch } = useOrders({ search, page, size: 12 });
  const createOrder = useCreateOrder();
  const updateStatus = useUpdateOrderStatus();
  const deleteOrder = useDeleteOrder();

  const handleCreate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const input: OrderInput = {
      customerName: String(fd.get("customerName")),
      customerEmail: String(fd.get("customerEmail")),
      productName: String(fd.get("productName")),
      quantity: Number(fd.get("quantity")),
      total: Number(fd.get("total")),
      notes: String(fd.get("notes") || ""),
    };
    try {
      await createOrder.mutateAsync(input);
      toast.success("Order created · saga started");
      setCreateOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create order");
    }
  };

  const handleStatus = async (id: string, status: string) => {
    try {
      await updateStatus.mutateAsync({ id, status });
      toast.success("Status updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteOrder.mutateAsync(id);
      toast.success("Order removed");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Commerce"
        title="Orders"
        description="Every order flows through the saga orchestrator. Watch each stage commit or compensate in real time."
        actions={
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4" />
                New order
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create order</DialogTitle>
                <DialogDescription>
                  Submitting will trigger the order saga. Totals over $5,000 are rejected by the
                  simulated payment step.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreate} className="grid gap-4">
                <div className="grid gap-1.5">
                  <Label htmlFor="customerName">Customer name</Label>
                  <Input id="customerName" name="customerName" required />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="customerEmail">Customer email</Label>
                  <Input id="customerEmail" name="customerEmail" type="email" required />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="productName">Product</Label>
                  <Input id="productName" name="productName" required />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="grid gap-1.5">
                    <Label htmlFor="quantity">Quantity</Label>
                    <Input id="quantity" name="quantity" type="number" min={1} defaultValue={1} required />
                  </div>
                  <div className="grid gap-1.5">
                    <Label htmlFor="total">Total (USD)</Label>
                    <Input id="total" name="total" type="number" min={0} step="0.01" required />
                  </div>
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea id="notes" name="notes" placeholder="Optional internal note…" />
                </div>
                <DialogFooter>
                  <Button type="button" variant="ghost" onClick={() => setCreateOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createOrder.isPending}>
                    {createOrder.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                    Create order
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <Card className="p-0 overflow-hidden">
        <div className="flex items-center gap-3 border-b border-white/[0.05] p-4">
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by reference or customer…"
              className="pl-10"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
            />
          </div>
          <div className="ml-auto text-xs text-muted-foreground">
            {data ? `${data.totalElements} total` : ""}
          </div>
        </div>

        {isError && <ErrorState onRetry={() => refetch()} />}

        {!isError && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/[0.05] text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Reference</th>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium text-right">Qty</th>
                  <th className="px-4 py-3 font-medium text-right">Total</th>
                  <th className="px-4 py-3 font-medium">Created</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {isLoading &&
                  Array.from({ length: 6 }).map((_, i) => (
                    <tr key={i} className="border-b border-white/[0.04]">
                      {Array.from({ length: 8 }).map((__, j) => (
                        <td key={j} className="px-4 py-4">
                          <Skeleton className="h-3 w-full" />
                        </td>
                      ))}
                    </tr>
                  ))}

                {!isLoading &&
                  data?.content.map((order, i) => (
                    <motion.tr
                      key={order.id}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.02 }}
                      className="border-b border-white/[0.04] transition-colors hover:bg-white/[0.02]"
                    >
                      <td className="px-4 py-3 font-mono text-xs text-neon-violet">
                        {order.reference}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium">{order.customerName}</div>
                        <div className="text-xs text-muted-foreground">{order.customerEmail}</div>
                      </td>
                      <td className="px-4 py-3">{order.productName}</td>
                      <td className="px-4 py-3 text-right font-mono text-xs">{order.quantity}</td>
                      <td className="px-4 py-3 text-right font-mono">{formatCurrency(order.total)}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <Select
                          defaultValue={order.status}
                          onValueChange={(v) => handleStatus(order.id, v)}
                        >
                          <SelectTrigger className="h-8 w-[170px] py-0 text-xs">
                            <SelectValue>
                              <StatusBadge status={order.status} />
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            {STATUS_OPTIONS.map((s) => (
                              <SelectItem key={s} value={s}>
                                <StatusBadge status={s} />
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(order.id)}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </motion.tr>
                  ))}
              </tbody>
            </table>

            {!isLoading && data?.content.length === 0 && (
              <EmptyState
                icon={ShoppingBag}
                title="No orders yet"
                description="Create one above to start the saga workflow."
              />
            )}

            {data && data.totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-white/[0.05] p-4 text-xs text-muted-foreground">
                <div>
                  Page {data.number + 1} of {data.totalPages}
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={data.first}
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={data.last}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
