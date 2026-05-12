import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  BarChart3,
  Bell,
  Settings,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useNotificationStats } from "@/api/notifications";

const items = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/orders", label: "Orders", icon: ShoppingBag },
  { to: "/products", label: "Products", icon: Package },
  { to: "/customers", label: "Customers", icon: Users },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/notifications", label: "Notifications", icon: Bell },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { data: notifStats } = useNotificationStats();

  return (
    <aside className="flex h-full w-[260px] flex-col gap-2 border-r border-white/[0.06] bg-ink-900/60 px-4 py-6 backdrop-blur-xl">
      <div className="mb-4 flex items-center gap-3 px-2">
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-violet-glow shadow-glow">
          <Sparkles className="h-4 w-4 text-white" />
        </div>
        <div className="leading-tight">
          <div className="font-display text-base font-semibold tracking-tight">Acme</div>
          <div className="text-[11px] uppercase tracking-widest text-muted-foreground">
            Admin Console
          </div>
        </div>
      </div>

      <nav className="flex flex-col gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          const showBadge = item.to === "/notifications" && (notifStats?.unread ?? 0) > 0;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all",
                  "text-muted-foreground hover:text-foreground hover:bg-white/[0.04]",
                  isActive && "text-foreground"
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.div
                      layoutId="sidebar-pill"
                      className="absolute inset-0 rounded-xl bg-white/[0.05] gradient-border"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <Icon className={cn("relative h-4 w-4", isActive && "text-neon-violet")} />
                  <span className="relative">{item.label}</span>
                  {showBadge && (
                    <span className="relative ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-violet-glow px-1.5 text-[10px] font-semibold text-white">
                      {notifStats?.unread}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-auto">
        <div className="relative overflow-hidden rounded-2xl panel p-4">
          <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-violet-glow opacity-30 blur-3xl" />
          <div className="relative">
            <div className="font-display text-sm font-semibold">Pro tier active</div>
            <p className="mt-1 text-xs text-muted-foreground">
              Unlimited workflows, advanced analytics, and priority support.
            </p>
            <button className="mt-3 text-xs font-medium text-neon-violet hover:underline">
              Manage plan →
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
