import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { initialProducts, initialCategories, initialSizes, type Product } from "./products";

type Store = {
  products: Product[];
  categories: string[];
  sizes: string[];
  addProduct: (p: Omit<Product, "id">) => void;
  updateProduct: (id: string, p: Omit<Product, "id">) => void;
  deleteProduct: (id: string) => void;
  addCategory: (c: string) => void;
  deleteCategory: (c: string) => void;
  addSize: (s: string) => void;
  deleteSize: (s: string) => void;
  resetAll: () => void;
};

const Ctx = createContext<Store | null>(null);

const KEY = "rebrota:store:v1";

type Persisted = { products: Product[]; categories: string[]; sizes: string[] };

function load(): Persisted {
  if (typeof window === "undefined") {
    return { products: initialProducts, categories: initialCategories, sizes: initialSizes };
  }
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Persisted;
      // migração: garante campo stock e measurements em produtos antigos
      parsed.products = parsed.products.map((p) => ({
        ...p,
        stock: typeof p.stock === "number" ? p.stock : 1,
        measurements: p.measurements ?? {},
      }));
      return parsed;
    }
  } catch {}
  return { products: initialProducts, categories: initialCategories, sizes: initialSizes };
}

export function ProductsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Persisted>(() => ({
    products: initialProducts,
    categories: initialCategories,
    sizes: initialSizes,
  }));
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setState(load());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {}
  }, [state, hydrated]);

  const value = useMemo<Store>(() => ({
    products: state.products,
    categories: state.categories,
    sizes: state.sizes,
    addProduct: (p) => setState((s) => ({ ...s, products: [...s.products, { ...p, id: crypto.randomUUID() }] })),
    updateProduct: (id, p) => setState((s) => ({ ...s, products: s.products.map((x) => x.id === id ? { ...p, id } : x) })),
    deleteProduct: (id) => setState((s) => ({ ...s, products: s.products.filter((x) => x.id !== id) })),
    addCategory: (c) => setState((s) => s.categories.includes(c) ? s : ({ ...s, categories: [...s.categories, c] })),
    deleteCategory: (c) => setState((s) => ({ ...s, categories: s.categories.filter((x) => x !== c) })),
    addSize: (sz) => setState((s) => s.sizes.includes(sz) ? s : ({ ...s, sizes: [...s.sizes, sz] })),
    deleteSize: (sz) => setState((s) => ({ ...s, sizes: s.sizes.filter((x) => x !== sz) })),
    resetAll: () => setState({ products: initialProducts, categories: initialCategories, sizes: initialSizes }),
  }), [state]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useProductsStore() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useProductsStore must be used within ProductsProvider");
  return c;
}
