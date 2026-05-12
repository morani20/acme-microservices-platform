import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type Page } from "@/lib/api";

export type Notification = {
  id: string;
  eventType: string;
  referenceId?: string;
  title: string;
  message?: string;
  severity: "INFO" | "SUCCESS" | "WARNING" | "ERROR";
  read: boolean;
  createdAt: string;
};

export function useNotifications(params: { page?: number; size?: number } = {}) {
  return useQuery({
    queryKey: ["notifications", params],
    queryFn: async () => (await api.get<Page<Notification>>("/notifications", { params })).data,
    refetchInterval: 10_000,
  });
}

export function useNotificationStats() {
  return useQuery({
    queryKey: ["notifications", "stats"],
    queryFn: async () => (await api.get<{ total: number; unread: number }>("/notifications/stats")).data,
    refetchInterval: 10_000,
  });
}

export function useMarkRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => (await api.patch(`/notifications/${id}/read`)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });
}

export function useMarkAllRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => (await api.post("/notifications/mark-all-read")).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });
}
