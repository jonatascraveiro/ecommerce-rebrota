import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Leaf, ArrowLeft, LogOut, Heart, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { useCustomers, emptyPrefs, type Preferences } from "@/lib/customers-store";
import { useProductsStore } from "@/lib/products-store";

export const Route = createFileRoute("/conta")({
  head: () => ({
    meta: [
      { title: "Minha conta — Ateliê Rebrota" },
      { name: "description", content: "Crie sua conta no Ateliê Rebrota e escolha tamanho, cor, categoria e faixa de preço para receber promoções feitas sob medida." },
      { property: "og:title", content: "Minha conta — Ateliê Rebrota" },
      { property: "og:description", content: "Salve suas preferências de tamanho, cor e categoria e receba promoções direcionadas do nosso brechó." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContaPage,
});

const BRL = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function ContaPage() {
  const { current, hydrated } = useCustomers();
  return (
    <div className="min-h-screen bg-secondary/30">
      <header className="border-b border-border bg-background">
        <div className="mx-auto max-w-3xl px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <Leaf className="h-5 w-5 text-accent" />
            <span className="font-display text-xl">Ateliê Rebrota</span>
          </Link>
          <Link to="/" className="text-sm text-muted-foreground hover:text-primary flex items-center gap-1">
            <ArrowLeft className="h-4 w-4" /> Voltar à vitrine
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-10">
        {!hydrated ? null : current ? <PrefsPanel /> : <AuthPanel />}
      </main>
    </div>
  );
}

function AuthPanel() {
  const { signIn, signUp } = useCustomers();
  const [mode, setMode] = useState<"login" | "signup">("signup");
  const [form, setForm] = useState({ name: "", email: "", whatsapp: "", password: "" });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (mode === "login") {
      const r = signIn(form.email, form.password);
      if (!r.ok) return toast.error(r.error!);
      toast.success("Bem-vindo de volta!");
      return;
    }
    if (form.name.trim().length < 2) return toast.error("Informe seu nome.");
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return toast.error("E-mail inválido.");
    if (form.whatsapp.replace(/\D/g, "").length < 10) return toast.error("WhatsApp inválido (com DDD).");
    if (form.password.length < 6) return toast.error("A senha precisa ter ao menos 6 caracteres.");
    const r = signUp(form);
    if (!r.ok) return toast.error(r.error!);
    toast.success("Conta criada! Agora escolha suas preferências.");
  }

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-border bg-background p-8">
      <div className="text-center">
        <Heart className="mx-auto h-6 w-6 text-accent" />
        <h1 className="mt-3 font-display text-2xl">Promoções feitas para você</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Crie sua conta e conte o que procura: avisamos quando chegar uma peça no seu tamanho, cor e estilo.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-1 rounded-full bg-secondary p-1 text-sm">
        {(["signup", "login"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`rounded-full py-2 transition-colors ${mode === m ? "bg-background font-medium shadow-sm" : "text-muted-foreground"}`}
          >
            {m === "signup" ? "Criar conta" : "Entrar"}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="mt-6 space-y-4">
        {mode === "signup" && (
          <>
            <div className="space-y-2">
              <Label htmlFor="name">Nome</Label>
              <Input id="name" value={form.name} maxLength={80} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Maria Silva" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="wpp">WhatsApp (com DDD)</Label>
              <Input id="wpp" value={form.whatsapp} maxLength={20} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} placeholder="67 99298-4837" />
            </div>
          </>
        )}
        <div className="space-y-2">
          <Label htmlFor="email">E-mail</Label>
          <Input id="email" type="email" value={form.email} maxLength={255} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="voce@email.com" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="pass">Senha</Label>
          <Input id="pass" type="password" value={form.password} maxLength={72} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="mínimo 6 caracteres" />
        </div>
        <Button type="submit" className="w-full rounded-full">
          {mode === "signup" ? "Criar conta" : "Entrar"}
        </Button>
      </form>
      <p className="mt-4 text-center text-xs text-muted-foreground">
        Cadastro simples salvo neste navegador, usado só para enviar promoções combinadas com você.
      </p>
    </div>
  );
}

function Chips({ options, selected, onToggle }: { options: string[]; selected: string[]; onToggle: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = selected.includes(o);
        return (
          <button
            key={o}
            type="button"
            onClick={() => onToggle(o)}
            className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
              on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:border-primary"
            }`}
          >
            {on && <Check className="mr-1 inline h-3 w-3" />}
            {o}
          </button>
        );
      })}
    </div>
  );
}

const BODY_FIELDS = [
  { key: "busto", label: "Busto" },
  { key: "cintura", label: "Cintura" },
  { key: "quadril", label: "Quadril" },
  { key: "ombro", label: "Ombro" },
  { key: "manga", label: "Manga" },
] as const;

type BodyKey = (typeof BODY_FIELDS)[number]["key"];

function fitFor(body: Partial<Record<BodyKey, number>>, m?: Record<string, number | undefined>) {
  if (!m) return null;
  const diffs: { key: BodyKey; diff: number }[] = [];
  for (const { key } of BODY_FIELDS) {
    const mine = body[key];
    const peca = m[key];
    if (typeof mine === "number" && typeof peca === "number") diffs.push({ key, diff: peca - mine });
  }
  if (diffs.length === 0) return null;
  const worst = diffs.reduce((a, b) => (Math.abs(b.diff) > Math.abs(a.diff) ? b : a));
  if (worst.diff < -2) return { label: "Pode ficar apertada", tone: "text-destructive" };
  if (worst.diff > 8) return { label: "Pode ficar folgada", tone: "text-muted-foreground" };
  return { label: "Deve servir em você", tone: "text-accent" };
}

function PrefsPanel() {
  const { current, updatePrefs, updateProfile, signOut } = useCustomers();
  const { products, categories, sizes } = useProductsStore();
  const colors = useMemo(() => Array.from(new Set(products.map((p) => p.color))).sort(), [products]);

  const [prefs, setPrefs] = useState<Preferences>(current?.prefs ?? emptyPrefs);
  const [profile, setProfile] = useState({ name: current?.name ?? "", whatsapp: current?.whatsapp ?? "" });
  const [body, setBody] = useState<Record<string, string>>(() =>
    Object.fromEntries(BODY_FIELDS.map((f) => [f.key, current?.body?.[f.key] ? String(current!.body![f.key]) : ""])),
  );

  useEffect(() => {
    if (current) {
      setPrefs(current.prefs);
      setProfile({ name: current.name, whatsapp: current.whatsapp });
      setBody(Object.fromEntries(BODY_FIELDS.map((f) => [f.key, current.body?.[f.key] ? String(current.body![f.key]) : ""])));
    }
  }, [current?.id]);

  const bodyNumbers = useMemo(() => {
    const o: Partial<Record<BodyKey, number>> = {};
    for (const { key } of BODY_FIELDS) {
      const n = Number(body[key]);
      if (body[key] !== "" && Number.isFinite(n) && n > 0) o[key] = n;
    }
    return o;
  }, [body]);

  const toggle = (key: "sizes" | "colors" | "categories") => (v: string) =>
    setPrefs((p) => ({ ...p, [key]: p[key].includes(v) ? p[key].filter((x) => x !== v) : [...p[key], v] }));

  const matches = products.filter(
    (p) =>
      (prefs.sizes.length === 0 || prefs.sizes.includes(p.size)) &&
      (prefs.colors.length === 0 || prefs.colors.includes(p.color)) &&
      (prefs.categories.length === 0 || prefs.categories.includes(p.category)) &&
      p.price <= prefs.maxPrice,
  );

  function save() {
    if (profile.name.trim().length < 2) return toast.error("Informe seu nome.");
    if (profile.whatsapp.replace(/\D/g, "").length < 10) return toast.error("WhatsApp inválido (com DDD).");
    updateProfile({ ...profile, body: bodyNumbers });
    updatePrefs(prefs);
    toast.success("Preferências salvas! Vamos te avisar das promoções certas.");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl">Olá, {current!.name.split(" ")[0]}</h1>
          <p className="text-sm text-muted-foreground">{current!.email}</p>
        </div>
        <Button variant="outline" className="rounded-full" onClick={() => { signOut(); toast.success("Você saiu da conta."); }}>
          <LogOut className="mr-2 h-4 w-4" /> Sair
        </Button>
      </div>

      <section className="rounded-2xl border border-border bg-background p-6 space-y-4">
        <h2 className="font-display text-lg">Seus dados</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="pname">Nome</Label>
            <Input id="pname" maxLength={80} value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="pwpp">WhatsApp</Label>
            <Input id="pwpp" maxLength={20} value={profile.whatsapp} onChange={(e) => setProfile({ ...profile, whatsapp: e.target.value })} />
          </div>
        </div>

        <div className="space-y-3 border-t border-border pt-4">
          <div>
            <h3 className="text-sm font-medium">Minhas medidas (cm)</h3>
            <p className="text-xs text-muted-foreground">
              Preencha para comparar automaticamente com as medidas das peças. Deixe em branco o que não quiser informar.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {BODY_FIELDS.map((f) => (
              <div key={f.key} className="space-y-1.5">
                <Label htmlFor={`b-${f.key}`} className="text-xs">{f.label}</Label>
                <Input
                  id={`b-${f.key}`}
                  type="number"
                  min={0}
                  max={250}
                  inputMode="decimal"
                  placeholder="cm"
                  value={body[f.key] ?? ""}
                  onChange={(e) => setBody((b) => ({ ...b, [f.key]: e.target.value }))}
                />
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Salve em “Salvar preferências” abaixo para guardar suas medidas.
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-background p-6 space-y-6">
        <div>
          <h2 className="font-display text-lg">Preferências de promoções</h2>
          <p className="text-sm text-muted-foreground">Deixe em branco para receber tudo daquele tipo.</p>
        </div>

        <div className="space-y-3">
          <Label>Tamanhos</Label>
          <Chips options={sizes} selected={prefs.sizes} onToggle={toggle("sizes")} />
        </div>
        <div className="space-y-3">
          <Label>Cores</Label>
          <Chips options={colors} selected={prefs.colors} onToggle={toggle("colors")} />
        </div>
        <div className="space-y-3">
          <Label>Categorias</Label>
          <Chips options={categories} selected={prefs.categories} onToggle={toggle("categories")} />
        </div>
        <div className="space-y-3">
          <Label>Faixa de preço — até {BRL(prefs.maxPrice)}</Label>
          <Slider value={[prefs.maxPrice]} min={20} max={400} step={10} onValueChange={([v]) => setPrefs({ ...prefs, maxPrice: v })} />
        </div>
        <div className="flex items-center justify-between rounded-xl bg-secondary/60 p-4">
          <div>
            <p className="text-sm font-medium">Quero receber promoções no WhatsApp</p>
            <p className="text-xs text-muted-foreground">Você pode desativar quando quiser.</p>
          </div>
          <Switch checked={prefs.optIn} onCheckedChange={(v) => setPrefs({ ...prefs, optIn: v })} />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button className="rounded-full" onClick={save}>Salvar preferências</Button>
          <Badge variant="secondary" className="rounded-full font-normal">
            {matches.length} peça(s) combinam com você hoje
          </Badge>
        </div>
      </section>

      {matches.length > 0 && (
        <section className="rounded-2xl border border-border bg-background p-6">
          <h2 className="font-display text-lg">Peças no seu perfil</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {matches.slice(0, 6).map((p) => {
              const fit = fitFor(bodyNumbers, p.measurements as Record<string, number | undefined> | undefined);
              return (
              <Link
                key={p.id}
                to="/produtos/$id"
                params={{ id: p.id }}
                className="flex items-center gap-3 rounded-xl border border-border p-3 hover:border-primary transition-colors"
              >
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg" style={{ background: p.tone }}>
                  {p.imageUrl && <img src={p.imageUrl} alt={p.name} className="h-full w-full object-cover" loading="lazy" />}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{p.name}</p>
                  <p className="text-xs text-muted-foreground">{p.size} · {p.color} · {BRL(p.price)}</p>
                  {fit && <p className={`text-xs ${fit.tone}`}>{fit.label}</p>}
                </div>
              </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
