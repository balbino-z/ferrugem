export type ArtType = "shirt" | "pants" | "jacket" | "cap" | "tee" | "hoodie" | "overshirt" | "tote";

export interface Variant {
  id: number;
  size: string;
  stock: number;
  available: boolean;
}

export interface Product {
  id: number;
  slug: string;
  name: string;
  description: string;
  category: string;
  priceCents: number;
  artType: ArtType;
  colorMain: string;
  colorDetail: string;
  active: boolean;
  soldOut: boolean;
  variants: Variant[];
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: "CUSTOMER" | "ADMIN";
}

export interface CartLine {
  id: number;
  variantId: number;
  slug: string;
  name: string;
  size: string;
  quantity: number;
  stock: number;
  unitPriceCents: number;
  subtotalCents: number;
  artType: ArtType;
  colorMain: string;
  colorDetail: string;
}

export interface Cart {
  items: CartLine[];
  itemCount: number;
  totalCents: number;
}

export interface Order {
  id: number;
  status: string;
  totalCents: number;
  createdAt: string;
  customerEmail: string | null;
  items: { productName: string; size: string; unitPriceCents: number; quantity: number }[];
}

export const CATEGORIES: { value: string; label: string }[] = [
  { value: "camisas", label: "Camisas" },
  { value: "camisetas", label: "Camisetas" },
  { value: "calcas", label: "Calças" },
  { value: "jaquetas", label: "Jaquetas" },
  { value: "moletons", label: "Moletons" },
  { value: "acessorios", label: "Acessórios" },
];

export const ART_TYPES: { value: ArtType; label: string }[] = [
  { value: "shirt", label: "Camisa" },
  { value: "overshirt", label: "Sobrecamisa" },
  { value: "tee", label: "Camiseta" },
  { value: "hoodie", label: "Moletom" },
  { value: "jacket", label: "Jaqueta" },
  { value: "pants", label: "Calça" },
  { value: "cap", label: "Boné" },
  { value: "tote", label: "Sacola" },
];
