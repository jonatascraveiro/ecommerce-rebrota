import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type OrderItem = {
  productId: string;
  name: string;
  size: string;
  price: number;
  qty: number;
  imageUrl?: string;
};

export type Order = {
  id: string;
  createdAt: number;
  items: OrderItem[];
  total: number;
  status: "pendente" | "confirmado" | "cancelado";
};

type Store = {
  orders: Order[];
  addOrder: (o: Omit<Order, "id" | "createdAt" | "status">) => Order;
  updateStatus: (id: string, status: Order["status"]) => void;
  deleteOrder: (id: string) => void;
  clearAll: () => void;
};

const Ctx = createContext<Store | null>(null);
const KEY = "rebrota:orders:v1";

export function OrdersProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setOrders(JSON.parse(raw) as Order[]);
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try { localStorage.setItem(KEY, JSON.stringify(orders)); } catch {}
  }, [orders, hydrated]);

  const value = useMemo<Store>(() => ({
    orders,
    addOrder: (o) => {
      const order: Order = {
        ...o,
        id: `PED-${Date.now().toString(36).toUpperCase()}`,
        createdAt: Date.now(),
        status: "pendente",
      };
      setOrders((prev) => [order, ...prev]);
      return order;
    },
    updateStatus: (id, status) => setOrders((prev) => prev.map((o) => o.id === id ? { ...o, status } : o)),
    deleteOrder: (id) => setOrders((prev) => prev.filter((o) => o.id !== id)),
    clearAll: () => setOrders([]),
  }), [orders]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useOrders() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useOrders must be used within OrdersProvider");
  return c;
}
