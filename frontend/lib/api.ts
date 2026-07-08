import type { Category, LoginResponse, Product, ProductPayload, Staff, StaffPayload, Transaction, TransactionPayload, User } from "@/types/domain";

export const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    credentials: "include",
    headers: init.body instanceof FormData ? init.headers : { "Content-Type": "application/json", ...init.headers },
    ...init,
  });
  if (!res.ok) {
    const payload = await res.json().catch(() => ({}));
    throw new Error(payload.detail || `Request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  login: (employee_code: string, password: string) =>
    request<LoginResponse>("/auth/login", { method: "POST", body: JSON.stringify({ employee_code, password }) }),
  logout: () => request<{ ok: boolean }>("/auth/logout", { method: "POST" }),
  me: () => request<User>("/auth/me"),
  categories: () => request<Category[]>("/categories"),
  products: (params: URLSearchParams) => request<{ items: Product[]; total: number }>(`/products?${params}`),
  createProduct: (payload: ProductPayload) => request<Product>("/products", { method: "POST", body: JSON.stringify(payload) }),
  updateProduct: (id: number, payload: Partial<ProductPayload> & { is_active?: boolean }) =>
    request<Product>(`/products/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
  uploadImage: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return request<{ image_url: string }>("/products/image", { method: "POST", body: form });
  },
  transactions: (params: URLSearchParams) => request<{ items: Transaction[]; total: number }>(`/transactions?${params}`),
  createTransaction: (payload: TransactionPayload) =>
    request<Transaction>("/transactions", { method: "POST", body: JSON.stringify(payload) }),
  staff: () => request<Staff[]>("/staff"),
  roles: () => request<Array<{ id: number; name: string; code: string; power_level: number }>>("/roles"),
  createStaff: (payload: StaffPayload) => request<Staff>("/staff", { method: "POST", body: JSON.stringify(payload) }),
  updateStaff: (id: number, payload: Partial<StaffPayload> & { is_active?: boolean }) =>
    request<{ ok: boolean }>(`/staff/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
};
