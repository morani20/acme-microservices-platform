import { useMemo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { useRevenueByDay } from "@/api/orders";
import { formatCurrency } from "@/lib/utils";

export function RevenueChart() {
  const { data, isLoading } = useRevenueByDay(14);

  const chartData = useMemo(() => {
    if (!data) return [];
    return data.map((d) => ({
      day: d.day.slice(5),
      total: Number(d.total),
    }));
  }, [data]);

  const total = chartData.reduce((acc, p) => acc + p.total, 0);

  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle>Revenue</CardTitle>
            <CardDescription>Last 14 days · paid + fulfilled</CardDescription>
          </div>
          <div className="text-right">
            <div className="font-display text-2xl font-semibold tracking-tight">
              {formatCurrency(total)}
            </div>
            <div className="text-xs text-muted-foreground">14d total</div>
          </div>
        </div>
      </CardHeader>

      <div className="-mx-2 h-[260px]">
        {isLoading ? (
          <div className="m-2 h-[244px] skeleton" />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7c5cff" stopOpacity={0.55} />
                  <stop offset="100%" stopColor="#7c5cff" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 6" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis
                dataKey="day"
                stroke="rgba(255,255,255,0.4)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="rgba(255,255,255,0.4)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `$${(v / 1000).toFixed(1)}k`}
                width={50}
              />
              <Tooltip
                cursor={{ stroke: "rgba(124,92,255,0.4)", strokeWidth: 1 }}
                contentStyle={{
                  background: "rgba(15,15,22,0.95)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: 12,
                  color: "#e7e9f3",
                  fontSize: 12,
                }}
                labelStyle={{ color: "#a8acc0" }}
                formatter={(value: number) => [formatCurrency(value), "Revenue"]}
              />
              <Area
                type="monotone"
                dataKey="total"
                stroke="#a78bfa"
                strokeWidth={2}
                fill="url(#revenueFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
}
