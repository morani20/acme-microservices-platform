import { motion } from "framer-motion";
import { AlertTriangle, Bell, CheckCircle2, CheckCheck, Info } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/Empty";
import { useMarkAllRead, useMarkRead, useNotifications } from "@/api/notifications";
import { cn, formatRelative } from "@/lib/utils";

const iconFor = (severity: string) => {
  switch (severity) {
    case "SUCCESS":
      return { Icon: CheckCircle2, tone: "text-success bg-success/10 border-success/20" };
    case "ERROR":
      return { Icon: AlertTriangle, tone: "text-destructive bg-destructive/10 border-destructive/20" };
    case "WARNING":
      return { Icon: AlertTriangle, tone: "text-warning bg-warning/10 border-warning/20" };
    default:
      return { Icon: Info, tone: "text-accent bg-accent/10 border-accent/20" };
  }
};

export function NotificationsPage() {
  const { data, isLoading } = useNotifications({ size: 50 });
  const markRead = useMarkRead();
  const markAll = useMarkAllRead();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Inbox"
        title="Notifications"
        description="Real-time domain events streamed from the order saga via RabbitMQ into notification-service."
        actions={
          <Button
            variant="secondary"
            onClick={async () => {
              try {
                await markAll.mutateAsync();
                toast.success("All notifications marked as read");
              } catch (err) {
                toast.error(err instanceof Error ? err.message : "Failed");
              }
            }}
          >
            <CheckCheck className="h-4 w-4" /> Mark all read
          </Button>
        }
      />

      <Card className="p-0 overflow-hidden">
        {isLoading && (
          <div className="space-y-2 p-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 py-2">
                <Skeleton className="h-10 w-10 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-1/3" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!isLoading && data?.content.length === 0 && (
          <EmptyState icon={Bell} title="Inbox is empty" description="Trigger an order to see live saga events here." />
        )}

        {!isLoading &&
          data?.content.map((n, i) => {
            const { Icon, tone } = iconFor(n.severity);
            return (
              <motion.div
                key={n.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.02 }}
                className={cn(
                  "group flex items-start gap-4 border-b border-white/[0.04] p-4 transition-colors last:border-b-0",
                  !n.read && "bg-white/[0.02]"
                )}
              >
                <div className={cn("grid h-10 w-10 place-items-center rounded-xl border", tone)}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{n.title}</span>
                    {!n.read && <span className="h-1.5 w-1.5 rounded-full bg-neon-violet" />}
                  </div>
                  <p className="mt-0.5 text-sm text-muted-foreground">{n.message}</p>
                  <div className="mt-1 text-[11px] uppercase tracking-wider text-muted-foreground">
                    {n.eventType} · {formatRelative(n.createdAt)}
                  </div>
                </div>
                {!n.read && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={async () => {
                      try {
                        await markRead.mutateAsync(n.id);
                      } catch {
                        toast.error("Failed");
                      }
                    }}
                  >
                    Mark read
                  </Button>
                )}
              </motion.div>
            );
          })}
      </Card>
    </div>
  );
}
