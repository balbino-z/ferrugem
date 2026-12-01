import type { Cart, Order, Product, User } from "./types";

const TOKEN_KEY = "ferrugem.token";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export const tokenStore = {
  get: () => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set: (t: string | null) => {
    try {
      if (t) localStorage.setItem(TOKEN_KEY, t);
      else localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* navegador sem storage: a sessão dura só esta aba */
    }
  },
};

/** Um só lugar para falar com a API: põe o token, lê o ProblemDetail e traduz o erro. */
async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body) headers.set("Content-Type", "application/json");
  const token = tokenStore.get();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const res = await fetch(`/api${path}`, { ...init, headers });
  if (!res.ok) {
    let message = "Algo deu errado. Tente de novo.";
    if (res.status === 401) message = "Sua sessão expirou. Entre de novo.";
    try {
      const problem = await res.json();
      if (problem?.detail) message = problem.detail;
    } catch {
      /* resposta sem corpo */
    }
    throw new ApiError(res.status, message);
  }
  return res.status === 204 ? (undefined as T) : res.json();
}

const json = (body: unknown) => JSON.stringify(body);

export interface ProductFilters {
  category?: string;
  size?: string;
  maxPriceCents?: number;
  sort?: string;
}

export interface ProductInput {
  name: string;
  description: string;
  category: string;
  priceCents: number;
  artType: string;
  colorMain: string;
  colorDetail: string;
  active: boolean;
  sizes?: { size: string; stock: number }[];
}

export const api = {
  products: (f: ProductFilters = {}) => {
    const q = new URLSearchParams();
    Object.entries(f).forEach(([k, v]) => v !== undefined && v !== "" && q.set(k, String(v)));
    const qs = q.toString();
    return request<Product[]>(`/products${qs ? `?${qs}` : ""}`);
  },
  product: (slug: string) => request<Product>(`/products/${encodeURIComponent(slug)}`),

  register: (name: string, email: string, password: string) =>
    request<{ token: string; user: User }>("/auth/register", { method: "POST", body: json({ name, email, password }) }),
  login: (email: string, password: string) =>
    request<{ token: string; user: User }>("/auth/login", { method: "POST", body: json({ email, password }) }),
  me: () => request<User>("/me"),

  cart: () => request<Cart>("/cart"),
  addToCart: (variantId: number, quantity: number) =>
    request<Cart>("/cart/items", { method: "POST", body: json({ variantId, quantity }) }),
  updateCartItem: (id: number, quantity: number) =>
    request<Cart>(`/cart/items/${id}`, { method: "PATCH", body: json({ quantity }) }),
  removeCartItem: (id: number) => request<Cart>(`/cart/items/${id}`, { method: "DELETE" }),

  checkout: () => request<Order>("/orders", { method: "POST" }),
  myOrders: () => request<Order[]>("/orders"),

  admin: {
    products: () => request<Product[]>("/admin/products"),
    create: (p: ProductInput) => request<Product>("/admin/products", { method: "POST", body: json(p) }),
    update: (id: number, p: ProductInput) => request<Product>(`/admin/products/${id}`, { method: "PUT", body: json(p) }),
    setStock: (variantId: number, stock: number) =>
      request<Product>(`/admin/variants/${variantId}/stock`, { method: "PATCH", body: json({ stock }) }),
    orders: () => request<Order[]>("/admin/orders"),
  },
};
