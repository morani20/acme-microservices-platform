import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type Page } from "@/lib/api";

export type Product = {
  id: string;
  name: string;
  description?: string;
  category: string;
  price: number;
  stock: number;
  status: string;
  imageUrl?: string;
  createdAt: string;
};

export type ProductInput = {
  name: string;
  description?: string;
  category: string;
  price: number;
  stock: number;
  status?: string;
  imageUrl?: string;
};

export type ProductStats = {
  total: number;
  active: number;
  archived: number;
  byCategory: { category: string; count: number }[];
};

export function useProducts(params: { search?: string; page?: number; size?: number } = {}) {
  return useQuery({
    queryKey: ["products", params],
    queryFn: async () => (await api.get<Page<Product>>("/products", { params })).data,
  });
}

export function useProductStats() {
  return useQuery({
    queryKey: ["products", "stats"],
    queryFn: async () => (await api.get<ProductStats>("/products/stats")).data,
  });
}

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: ProductInput) => (await api.post<Product>("/products", input)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useUpdateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, input }: { id: string; input: ProductInput }) =>
      (await api.put<Product>(`/products/${id}`, input)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => (await api.delete(`/products/${id}`)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}
