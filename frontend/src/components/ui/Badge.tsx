import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium tracking-wide border",
  {
    variants: {
      variant: {
        default: "border-white/10 bg-white/[0.04] text-foreground",
        success: "border-success/30 bg-success/10 text-success",
        warning: "border-warning/30 bg-warning/10 text-warning",
        danger: "border-destructive/30 bg-destructive/10 text-destructive",
        info: "border-accent/30 bg-accent/10 text-accent",
        violet: "border-primary/30 bg-primary/10 text-neon-violet",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export function StatusBadge({ status }: { status: string }) {
  const v: BadgeProps["variant"] = (() => {
    switch (status) {
      case "FULFILLED":
      case "PAID":
      case "ACTIVE":
      case "SUCCESS":
        return "success";
      case "PENDING":
      case "PAYMENT_PROCESSING":
      case "INVITED":
      case "DRAFT":
      case "INFO":
        return "info";
      case "CANCELLED":
      case "PAYMENT_FAILED":
      case "SUSPENDED":
      case "ERROR":
        return "danger";
      case "ARCHIVED":
      case "WARNING":
        return "warning";
      default:
        return "default";
    }
  })();
  const label = status.replace(/_/g, " ").toLowerCase();
  return (
    <Badge variant={v} className="capitalize">
      <span className={cn("h-1.5 w-1.5 rounded-full", {
        "bg-success animate-pulse-soft": v === "success",
        "bg-accent animate-pulse-soft": v === "info",
        "bg-destructive": v === "danger",
        "bg-warning": v === "warning",
        "bg-muted-foreground": v === "default",
      })} />
      {label}
    </Badge>
  );
}
