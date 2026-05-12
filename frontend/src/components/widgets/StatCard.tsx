import { motion } from "framer-motion";
import { type LucideIcon, ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  delta,
  icon: Icon,
  accent = "violet",
  loading,
}: {
  label: string;
  value: string;
  delta?: number;
  icon: LucideIcon;
  accent?: "violet" | "blue" | "cyan" | "pink";
  loading?: boolean;
}) {
  const accentMap = {
    violet: "from-violet-glow/30 to-violet-glow/0 text-neon-violet",
    blue: "from-neon-blue/30 to-neon-blue/0 text-neon-blue",
    cyan: "from-neon-cyan/30 to-neon-cyan/0 text-neon-cyan",
    pink: "from-neon-pink/30 to-neon-pink/0 text-neon-pink",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="group relative overflow-hidden rounded-2xl panel p-5"
    >
      <div
        className={cn(
          "pointer-events-none absolute -right-6 -top-10 h-32 w-32 rounded-full bg-gradient-to-br opacity-60 blur-3xl transition-opacity group-hover:opacity-90",
          accentMap[accent]
        )}
      />
      <div className="relative flex items-start justify-between">
        <div>
          <div className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            {label}
          </div>
          {loading ? (
            <div className="mt-3 h-8 w-32 skeleton" />
          ) : (
            <div className="mt-2 font-display text-3xl font-semibold tracking-tight">{value}</div>
          )}
          {typeof delta === "number" && !loading && (
            <div
              className={cn(
                "mt-2 inline-flex items-center gap-1 text-xs font-medium",
                delta >= 0 ? "text-success" : "text-destructive"
              )}
            >
              {delta >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
              {Math.abs(delta).toFixed(1)}% vs last 30d
            </div>
          )}
        </div>
        <div className={cn("grid h-10 w-10 place-items-center rounded-xl bg-white/[0.04]", accentMap[accent])}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
    </motion.div>
  );
}
