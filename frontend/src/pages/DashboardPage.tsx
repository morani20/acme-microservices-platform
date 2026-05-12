import { DollarSign, Package, ShoppingBag, Users } from "lucide-react";

import { PageHeader } from "@/components/layout/PageHeader";
import { StatCard } from "@/components/widgets/StatCard";
import { RevenueChart } from "@/components/widgets/RevenueChart";
import { RecentOrders } from "@/components/widgets/RecentOrders";
import { ActivityFeed } from "@/components/widgets/ActivityFeed";
import { useOrderStats } from "@/api/orders";
import { useProductStats } from "@/api/products";
import { useCustomerStats } from "@/api/customers";
import { formatCurrency, formatNumber } from "@/lib/utils";

export function DashboardPage() {
  const orders = useOrderStats();
  const products = useProductStats();
  const customers = useCustomerStats();

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Overview"
        title="Operations dashboard"
        description="A real-time picture of orders, revenue, and platform health across every microservice."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Revenue (30d)"
          value={formatCurrency(orders.data?.revenue30d ?? 0)}
          delta={12.4}
          icon={DollarSign}
          accent="violet"
          loading={orders.isLoading}
        />
        <StatCard
          label="Orders"
          value={formatNumber(orders.data?.totalOrders ?? 0)}
          delta={5.2}
          icon={ShoppingBag}
          accent="blue"
          loading={orders.isLoading}
        />
        <StatCard
          label="Active customers"
          value={formatNumber(customers.data?.active ?? 0)}
          delta={3.1}
          icon={Users}
          accent="cyan"
          loading={customers.isLoading}
        />
        <StatCard
          label="Catalog products"
          value={formatNumber(products.data?.total ?? 0)}
          delta={-1.4}
          icon={Package}
          accent="pink"
          loading={products.isLoading}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RevenueChart />
        </div>
        <ActivityFeed />
      </div>

      <RecentOrders />
    </div>
  );
}
