import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type Page } from "@/lib/api";

export type Customer = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  status: string;
  createdAt: string;
};

export type CustomerInput = {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  status?: string;
};

export type CustomerStats = { total: number; active: number };

export function useCustomers(params: { search?: string; page?: number; size?: number } = {}) {
  return useQuery({
    queryKey: ["customers", params],
    queryFn: async () => (await api.get<Page<Customer>>("/users", { params })).data,
  });
}

export function useCustomerStats() {
  return useQuery({
    queryKey: ["customers", "stats"],
    queryFn: async () => (await api.get<CustomerStats>("/users/stats")).data,
  });
}

export function useCreateCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CustomerInput) => (await api.post<Customer>("/users", input)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["customers"] }),
  });
}

export function useUpdateCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, input }: { id: string; input: CustomerInput }) =>
      (await api.put<Customer>(`/users/${id}`, input)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["customers"] }),
  });
}

export function useDeleteCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => (await api.delete(`/users/${id}`)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["customers"] }),
  });
}
