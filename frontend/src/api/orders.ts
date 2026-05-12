import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type Page } from "@/lib/api";

export type Order = {
  id: string;
  reference: string;
  customerName: string;
  customerEmail: string;
  productName: string;
  quantity: number;
  total: number;
  status: string;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
};

export type OrderStats = {
  totalOrders: number;
  pending: number;
  paid: number;
  fulfilled: number;
  cancelled: number;
  totalRevenue: number;
  revenue30d: number;
};

export type OrderInput = {
  customerName: string;
  customerEmail: string;
  productName: string;
  quantity: number;
  total: number;
  notes?: string;
};

export function useOrders(params: { search?: string; page?: number; size?: number } = {}) {
  return useQuery({
    queryKey: ["orders", params],
    queryFn: async () => {
      const { data } = await api.get<Page<Order>>("/orders", { params });
      return data;
    },
  });
}

export function useOrderStats() {
  return useQuery({
    queryKey: ["orders", "stats"],
    queryFn: async () => (await api.get<OrderStats>("/orders/stats")).data,
    refetchInterval: 15_000,
  });
}

export function useRevenueByDay(days = 14) {
  return useQuery({
    queryKey: ["orders", "revenue-by-day", days],
    queryFn: async () =>
      (await api.get<{ day: string; total: number }[]>("/orders/revenue-by-day", { params: { days } })).data,
  });
}

export function useCreateOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: OrderInput) => (await api.post<Order>("/orders", input)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}

export function useUpdateOrderStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) =>
      (await api.patch<Order>(`/orders/${id}/status`, { status })).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["orders"] }),
  });
}

export function useDeleteOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => (await api.delete(`/orders/${id}`)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["orders"] }),
  });
}
