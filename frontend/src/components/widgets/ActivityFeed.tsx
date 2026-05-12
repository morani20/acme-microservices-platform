import { motion } from "framer-motion";
import { Activity, AlertTriangle, CheckCircle2, Info } from "lucide-react";

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { useNotifications } from "@/api/notifications";
import { formatRelative, cn } from "@/lib/utils";

const iconFor = (severity: string) => {
  switch (severity) {
    case "SUCCESS":
      return { Icon: CheckCircle2, tone: "text-success bg-success/10" };
    case "ERROR":
      return { Icon: AlertTriangle, tone: "text-destructive bg-destructive/10" };
    case "WARNING":
      return { Icon: AlertTriangle, tone: "text-warning bg-warning/10" };
    default:
      return { Icon: Info, tone: "text-accent bg-accent/10" };
  }
};

export function ActivityFeed() {
  const { data, isLoading } = useNotifications({ size: 8 });

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-neon-violet" />
          Live activity
        </CardTitle>
        <CardDescription>Saga events streamed from RabbitMQ</CardDescription>
      </CardHeader>

      <div className="relative flex flex-col gap-1">
        <div className="pointer-events-none absolute left-[18px] top-0 h-full w-px bg-gradient-to-b from-white/10 via-white/5 to-transparent" />

        {isLoading &&
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex gap-3 py-2">
              <Skeleton className="h-9 w-9 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-2/3" />
                <Skeleton className="h-3 w-1/3" />
              </div>
            </div>
          ))}

        {!isLoading && data?.content.length === 0 && (
          <div className="py-8 text-center text-sm text-muted-foreground">
            No activity yet. Create an order to see the saga in action.
          </div>
        )}

        {!isLoading &&
          data?.content.map((n, i) => {
            const { Icon, tone } = iconFor(n.severity);
            return (
              <motion.div
                key={n.id}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className="relative flex gap-3 py-2"
              >
                <div className={cn("relative grid h-9 w-9 place-items-center rounded-full", tone)}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{n.title}</div>
                  <div className="truncate text-xs text-muted-foreground">
                    {n.eventType} · {formatRelative(n.createdAt)}
                  </div>
                </div>
              </motion.div>
            );
          })}
      </div>
    </Card>
  );
}
