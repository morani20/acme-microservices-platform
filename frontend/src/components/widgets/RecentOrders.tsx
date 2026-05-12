import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatusBadge } from "@/components/ui/Badge";
import { Avatar, AvatarFallback } from "@/components/ui/Avatar";
import { useOrders } from "@/api/orders";
import { formatCurrency, formatRelative, initials } from "@/lib/utils";

export function RecentOrders() {
  const { data, isLoading } = useOrders({ size: 6 });

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle>Recent orders</CardTitle>
            <CardDescription>Latest activity from the order saga</CardDescription>
          </div>
          <Link
            to="/orders"
            className="inline-flex items-center gap-1 text-xs font-medium text-neon-violet hover:underline"
          >
            View all <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </CardHeader>

      <div className="flex flex-col">
        {isLoading &&
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 py-3">
              <Skeleton className="h-9 w-9 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-1/3" />
                <Skeleton className="h-3 w-1/4" />
              </div>
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
          ))}

        {!isLoading &&
          data?.content.map((order, i) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="flex items-center gap-4 border-b border-white/[0.04] py-3 last:border-b-0"
            >
              <Avatar className="h-9 w-9 text-[10px]">
                <AvatarFallback>{initials(order.customerName)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">{order.customerName}</div>
                <div className="truncate text-xs text-muted-foreground">
                  {order.reference} · {order.productName}
                </div>
              </div>
              <div className="hidden text-right sm:block">
                <div className="font-mono text-sm">{formatCurrency(order.total)}</div>
                <div className="text-[11px] text-muted-foreground">
                  {formatRelative(order.createdAt)}
                </div>
              </div>
              <StatusBadge status={order.status} />
            </motion.div>
          ))}
      </div>
    </Card>
  );
}
