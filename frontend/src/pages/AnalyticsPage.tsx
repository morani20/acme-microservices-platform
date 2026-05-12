import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { RevenueChart } from "@/components/widgets/RevenueChart";
import { useOrderStats } from "@/api/orders";
import { useProductStats } from "@/api/products";
import { formatCurrency, formatNumber } from "@/lib/utils";

const PIE_COLORS = ["#7c5cff", "#3aa6ff", "#5af0ff", "#a78bfa", "#f472b6", "#22c55e", "#f59e0b"];

export function AnalyticsPage() {
  const orders = useOrderStats();
  const products = useProductStats();

  const orderBars = useMemo(
    () => [
      { name: "Pending", value: orders.data?.pending ?? 0 },
      { name: "Paid", value: orders.data?.paid ?? 0 },
      { name: "Fulfilled", value: orders.data?.fulfilled ?? 0 },
      { name: "Cancelled", value: orders.data?.cancelled ?? 0 },
    ],
    [orders.data]
  );

  const categoryData = products.data?.byCategory ?? [];

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Insights"
        title="Analytics"
        description="Trends across the order pipeline and catalog. Aggregations are computed live in the order- and product-services."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <div className="text-[11px] uppercase tracking-widest text-muted-foreground">Total revenue</div>
          <div className="mt-2 font-display text-3xl font-semibold gradient-text">
            {formatCurrency(orders.data?.totalRevenue ?? 0)}
          </div>
          <div className="mt-1 text-xs text-muted-foreground">All time, paid + fulfilled</div>
        </Card>
        <Card>
          <div className="text-[11px] uppercase tracking-widest text-muted-foreground">Orders processed</div>
          <div className="mt-2 font-display text-3xl font-semibold">
            {formatNumber(orders.data?.totalOrders ?? 0)}
          </div>
          <div className="mt-1 text-xs text-muted-foreground">Across the saga lifecycle</div>
        </Card>
        <Card>
          <div className="text-[11px] uppercase tracking-widest text-muted-foreground">Catalog size</div>
          <div className="mt-2 font-display text-3xl font-semibold">
            {formatNumber(products.data?.total ?? 0)}
          </div>
          <div className="mt-1 text-xs text-muted-foreground">
            {formatNumber(products.data?.active ?? 0)} active · {formatNumber(products.data?.archived ?? 0)} archived
          </div>
        </Card>
      </div>

      <RevenueChart />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Order pipeline</CardTitle>
            <CardDescription>Distribution across saga states</CardDescription>
          </CardHeader>
          <div className="h-[280px] -mx-2">
            <ResponsiveContainer>
              <BarChart data={orderBars} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id="barFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7c5cff" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#3aa6ff" stopOpacity={0.7} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 6" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="name" stroke="rgba(255,255,255,0.4)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="rgba(255,255,255,0.4)" fontSize={11} tickLine={false} axisLine={false} width={32} />
                <Tooltip
                  cursor={{ fill: "rgba(124,92,255,0.08)" }}
                  contentStyle={{
                    background: "rgba(15,15,22,0.95)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="value" fill="url(#barFill)" radius={[8, 8, 0, 0]} maxBarSize={56} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Catalog by category</CardTitle>
            <CardDescription>Where the catalog leans</CardDescription>
          </CardHeader>
          <div className="h-[280px] -mx-2">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="count"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={100}
                  paddingAngle={3}
                  stroke="rgba(0,0,0,0)"
                >
                  {categoryData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "rgba(15,15,22,0.95)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  iconType="circle"
                  wrapperStyle={{ fontSize: 11, color: "#a8acc0" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
