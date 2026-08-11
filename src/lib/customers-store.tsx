import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Preferences = {
  sizes: string[];
  colors: string[];
  categories: string[];
  maxPrice: number;
  optIn: boolean;
};

export type BodyMeasurements = {
  busto?: number;
  cintura?: number;
  quadril?: number;
  ombro?: number;
  manga?: number;
};

export type Customer = {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
  password: string; // ofuscada — cadastro local de demonstração
  createdAt: number;
  prefs: Preferences;
  body?: BodyMeasurements;
};

export const emptyPrefs: Preferences = {
  sizes: [],
  colors: [],
  categories: [],
  maxPrice: 300,
  optIn: true,
};

type Store = {
  hydrated: boolean;
  customers: Customer[];
  current: Customer | null;
  signUp: (data: { name: string; email: string; whatsapp: string; password: string }) => { ok: boolean; error?: string };
  signIn: (email: string, password: string) => { ok: boolean; error?: string };
  signOut: () => void;
  updatePrefs: (prefs: Preferences) => void;
  updateProfile: (data: { name: string; whatsapp: string; body?: BodyMeasurements }) => void;
  deleteCustomer: (id: string) => void;
};

const Ctx = createContext<Store | null>(null);

const KEY = "rebrota:customers:v1";
const SESSION_KEY = "rebrota:customer:session";

const obfuscate = (s: string) => {
  try {
    return btoa(unescape(encodeURIComponent(`rb::${s}`)));
  } catch {
    return `rb::${s}`;
  }
};

export function CustomersProvider({ children }: { children: ReactNode }) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setCustomers(JSON.parse(raw) as Customer[]);
      setCurrentId(localStorage.getItem(SESSION_KEY));
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(customers));
    } catch {}
  }, [customers, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (currentId) localStorage.setItem(SESSION_KEY, currentId);
      else localStorage.removeItem(SESSION_KEY);
    } catch {}
  }, [currentId, hydrated]);

  const current = customers.find((c) => c.id === currentId) ?? null;

  const value = useMemo<Store>(() => ({
    hydrated,
    customers,
    current,
    signUp: ({ name, email, whatsapp, password }) => {
      const mail = email.trim().toLowerCase();
      if (customers.some((c) => c.email === mail)) {
        return { ok: false, error: "Já existe uma conta com este e-mail." };
      }
      const c: Customer = {
        id: crypto.randomUUID(),
        name: name.trim(),
        email: mail,
        whatsapp: whatsapp.replace(/\D/g, ""),
        password: obfuscate(password),
        createdAt: Date.now(),
        prefs: { ...emptyPrefs },
      };
      setCustomers((s) => [...s, c]);
      setCurrentId(c.id);
      return { ok: true };
    },
    signIn: (email, password) => {
      const mail = email.trim().toLowerCase();
      const found = customers.find((c) => c.email === mail);
      if (!found || found.password !== obfuscate(password)) {
        return { ok: false, error: "E-mail ou senha inválidos." };
      }
      setCurrentId(found.id);
      return { ok: true };
    },
    signOut: () => setCurrentId(null),
    updatePrefs: (prefs) =>
      setCustomers((s) => s.map((c) => (c.id === currentId ? { ...c, prefs } : c))),
    updateProfile: ({ name, whatsapp, body }) =>
      setCustomers((s) =>
        s.map((c) =>
          c.id === currentId
            ? { ...c, name: name.trim(), whatsapp: whatsapp.replace(/\D/g, ""), body: body ?? c.body }
            : c,
        ),
      ),
    deleteCustomer: (id) => {
      setCustomers((s) => s.filter((c) => c.id !== id));
      setCurrentId((cur) => (cur === id ? null : cur));
    },
  }), [customers, current, currentId, hydrated]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCustomers() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCustomers must be used within CustomersProvider");
  return c;
}
