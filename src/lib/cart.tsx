import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { Product } from "./products";

export type CartItem = { product: Product; qty: number };

type CartCtx = {
  items: CartItem[];
  add: (p: Product) => void;
  remove: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  count: number;
  total: number;
};

const Ctx = createContext<CartCtx | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  const value = useMemo<CartCtx>(() => ({
    items,
    add: (p) => setItems((prev) => {
      const found = prev.find((i) => i.product.id === p.id);
      const max = Math.max(0, p.stock ?? 1);
      if (max <= 0) return prev;
      if (found) {
        if (found.qty >= max) return prev;
        return prev.map((i) => i.product.id === p.id ? { ...i, qty: Math.min(max, i.qty + 1) } : i);
      }
      return [...prev, { product: p, qty: 1 }];
    }),
    remove: (id) => setItems((prev) => prev.filter((i) => i.product.id !== id)),
    setQty: (id, qty) => setItems((prev) => qty <= 0
      ? prev.filter((i) => i.product.id !== id)
      : prev.map((i) => i.product.id === id
          ? { ...i, qty: Math.min(qty, Math.max(1, i.product.stock ?? 1)) }
          : i)),
    clear: () => setItems([]),
    count: items.reduce((s, i) => s + i.qty, 0),
    total: items.reduce((s, i) => s + i.qty * i.product.price, 0),
  }), [items]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used within CartProvider");
  return c;
}
