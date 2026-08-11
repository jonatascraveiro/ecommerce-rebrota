import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Leaf, Plus, Pencil, Trash2, Lock, LogOut, RotateCcw, Tag, Ruler, Upload, X, Sparkles, MessageCircle, Instagram, Copy, Download, Users } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { ProductsProvider, useProductsStore } from "@/lib/products-store";
import { useOrders, type Order } from "@/lib/orders-store";
import { useCustomers } from "@/lib/customers-store";
import { conditions, type Product } from "@/lib/products";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin — Ateliê Rebrota" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: AdminPage,
});

// Shared password (client-side gate — não é auth de verdade)
const ADMIN_PASSWORD = "rebrota2026";
const SESSION_KEY = "rebrota:admin:unlocked";

const BRL = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function AdminPage() {
  return (
    <ProductsProvider>
      <div className="min-h-screen bg-secondary/30">
        <AdminHeader />
        <Gate>
          <AdminBody />
        </Gate>
        <Toaster position="top-right" />
      </div>
    </ProductsProvider>
  );
}

function AdminHeader() {
  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-background/80 border-b border-border">
      <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <Leaf className="h-5 w-5 text-accent" />
          <span className="font-display text-xl">Ateliê Rebrota</span>
          <Badge variant="secondary" className="ml-2 rounded-full">Admin</Badge>
        </Link>
        <Link to="/" className="text-sm text-muted-foreground hover:text-primary flex items-center gap-2">
          <ArrowLeft className="h-4 w-4" /> Voltar à loja
        </Link>
      </div>
    </header>
  );
}

function Gate({ children }: { children: React.ReactNode }) {
  const [unlocked, setUnlocked] = useState(false);
  const [checked, setChecked] = useState(false);
  const [pw, setPw] = useState("");

  useEffect(() => {
    setUnlocked(sessionStorage.getItem(SESSION_KEY) === "1");
    setChecked(true);
  }, []);

  if (!checked) return null;

  if (!unlocked) {
    return (
      <div className="mx-auto max-w-md px-6 py-24">
        <div className="bg-card border border-border rounded-2xl p-8 shadow-[var(--shadow-card)]">
          <div className="flex items-center gap-3 mb-6">
            <span className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Lock className="h-5 w-5 text-primary" />
            </span>
            <div>
              <h1 className="font-display text-2xl">Painel restrito</h1>
              <p className="text-sm text-muted-foreground">Informe a senha para continuar.</p>
            </div>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (pw === ADMIN_PASSWORD) {
                sessionStorage.setItem(SESSION_KEY, "1");
                setUnlocked(true);
                toast.success("Bem-vinda de volta!");
              } else {
                toast.error("Senha incorreta.");
              }
            }}
            className="space-y-4"
          >
            <div>
              <Label htmlFor="pw">Senha</Label>
              <Input id="pw" type="password" value={pw} onChange={(e) => setPw(e.target.value)} className="mt-2 rounded-xl" autoFocus />
            </div>
            <Button type="submit" className="w-full rounded-full" size="lg">Entrar</Button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="mx-auto max-w-6xl px-6 pt-6 flex justify-end">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => { sessionStorage.removeItem(SESSION_KEY); setUnlocked(false); }}
        >
          <LogOut className="h-4 w-4 mr-2" /> Sair
        </Button>
      </div>
      {children}
    </>
  );
}

function AdminBody() {
  const { products, categories, sizes, deleteProduct, resetAll } = useProductsStore();

  return (
    <div className="mx-auto max-w-6xl px-6 py-8 space-y-10">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <p className="text-sm text-accent font-medium uppercase tracking-wider">Painel</p>
          <h1 className="font-display text-4xl mt-2">Gerenciar a vitrine</h1>
          <p className="text-muted-foreground mt-2 max-w-lg">
            Adicione, edite ou remova peças, categorias e tamanhos. As alterações ficam salvas neste navegador.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => { if (confirm("Restaurar dados iniciais? Suas alterações serão perdidas.")) { resetAll(); toast.success("Vitrine restaurada."); } }}
            className="rounded-full"
          >
            <RotateCcw className="h-4 w-4 mr-2" /> Restaurar padrão
          </Button>
          <ProductDialog trigger={
            <Button className="rounded-full"><Plus className="h-4 w-4 mr-2" /> Nova peça</Button>
          } />
        </div>
      </div>

      {/* Products */}
      <section className="bg-card border border-border rounded-2xl shadow-[var(--shadow-card)] overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h2 className="font-display text-xl">Peças ({products.length})</h2>
        </div>
        {products.length === 0 ? (
          <div className="p-16 text-center text-muted-foreground">Nenhuma peça cadastrada.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-secondary/50 text-muted-foreground text-xs uppercase tracking-wider">
                <tr>
                  <th className="text-left px-6 py-3 font-medium">Peça</th>
                  <th className="text-left px-4 py-3 font-medium">Categoria</th>
                  <th className="text-left px-4 py-3 font-medium">Tam.</th>
                  <th className="text-left px-4 py-3 font-medium">Condição</th>
                  <th className="text-center px-4 py-3 font-medium">Estoque</th>
                  <th className="text-right px-4 py-3 font-medium">Preço</th>
                  <th className="px-6 py-3" />
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} className="border-t border-border">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-12 rounded-md flex-shrink-0 bg-cover bg-center"
                          style={p.imageUrl
                            ? { backgroundImage: `url(${p.imageUrl})` }
                            : { background: `linear-gradient(140deg, ${p.tone}, color-mix(in oklab, ${p.tone} 70%, white))` }}
                        />
                        <div>
                          <div className="font-medium">{p.name}</div>
                          <div className="text-xs text-muted-foreground">{p.color}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">{p.category}</td>
                    <td className="px-4 py-3">{p.size}</td>
                    <td className="px-4 py-3">
                      <Badge variant="secondary" className="rounded-full font-normal">{p.condition}</Badge>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {p.stock <= 0 ? (
                        <Badge variant="destructive" className="rounded-full font-normal">Esgotado</Badge>
                      ) : (
                        <span className={p.stock <= 2 ? "text-accent font-medium" : "font-medium"}>{p.stock}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-primary">{BRL(p.price)}</td>
                    <td className="px-6 py-3">
                      <div className="flex justify-end gap-1">
                        <ProductDialog
                          product={p}
                          trigger={<Button size="icon" variant="ghost" className="h-8 w-8"><Pencil className="h-4 w-4" /></Button>}
                        />
                        <Button
                          size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => { if (confirm(`Remover "${p.name}"?`)) { deleteProduct(p.id); toast.success("Peça removida."); } }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <OrdersSection />

      <PromotionsSection />

      <AudienceSection />

      <div className="grid md:grid-cols-2 gap-6">
        <TaxonomyCard
          title="Categorias"
          icon={<Tag className="h-4 w-4" />}
          items={categories}
          placeholder="Ex: Sapatos"
          kind="category"
        />
        <TaxonomyCard
          title="Tamanhos"
          icon={<Ruler className="h-4 w-4" />}
          items={sizes}
          placeholder="Ex: XG"
          kind="size"
        />
      </div>
    </div>
  );
}

const DATE = (t: number) => new Date(t).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });

function statusClass(s: Order["status"]) {
  if (s === "confirmado") return "bg-accent text-accent-foreground";
  if (s === "cancelado") return "bg-destructive text-destructive-foreground";
  return "bg-secondary text-secondary-foreground";
}

function OrdersSection() {
  const { orders, updateStatus, deleteOrder, clearAll } = useOrders();
  const [filter, setFilter] = useState<"todos" | Order["status"]>("todos");

  const filtered = filter === "todos" ? orders : orders.filter((o) => o.status === filter);
  const revenue = orders.filter((o) => o.status === "confirmado").reduce((s, o) => s + o.total, 0);
  const pending = orders.filter((o) => o.status === "pendente").length;

  return (
    <section className="bg-card border border-border rounded-2xl shadow-[var(--shadow-card)] overflow-hidden">
      <div className="px-6 py-4 border-b border-border flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="font-display text-xl">Pedidos ({orders.length})</h2>
          <p className="text-xs text-muted-foreground mt-1">
            {pending} pendente{pending === 1 ? "" : "s"} · Receita confirmada: <span className="font-medium text-foreground">{BRL(revenue)}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
            <SelectTrigger className="w-40 rounded-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos</SelectItem>
              <SelectItem value="pendente">Pendentes</SelectItem>
              <SelectItem value="confirmado">Confirmados</SelectItem>
              <SelectItem value="cancelado">Cancelados</SelectItem>
            </SelectContent>
          </Select>
          {orders.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { if (confirm("Limpar todos os pedidos?")) { clearAll(); toast.success("Histórico limpo."); } }}
            >
              Limpar
            </Button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-16 text-center text-muted-foreground">
          {orders.length === 0 ? "Nenhum pedido registrado ainda." : "Nenhum pedido com esse filtro."}
        </div>
      ) : (
        <div className="divide-y divide-border">
          {filtered.map((o) => (
            <div key={o.id} className="px-6 py-4 flex items-start justify-between gap-4 flex-wrap">
              <div className="flex-1 min-w-[240px]">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium">{o.id}</span>
                  <Badge className={`rounded-full border-0 ${statusClass(o.status)}`}>{o.status}</Badge>
                  <span className="text-xs text-muted-foreground">{DATE(o.createdAt)}</span>
                </div>
                <ul className="mt-2 text-sm text-muted-foreground space-y-0.5">
                  {o.items.map((it) => (
                    <li key={it.productId}>
                      {it.qty}x <span className="text-foreground">{it.name}</span> <span className="text-xs">(Tam. {it.size})</span> — {BRL(it.price * it.qty)}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className="font-display text-lg text-primary">{BRL(o.total)}</span>
                <div className="flex items-center gap-2">
                  <Select value={o.status} onValueChange={(v) => { updateStatus(o.id, v as Order["status"]); toast.success(`Pedido ${o.id}: ${v}`); }}>
                    <SelectTrigger className="w-36 h-9 rounded-full text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pendente">Pendente</SelectItem>
                      <SelectItem value="confirmado">Confirmado</SelectItem>
                      <SelectItem value="cancelado">Cancelado</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-9 w-9 text-muted-foreground hover:text-destructive"
                    onClick={() => { deleteOrder(o.id); toast.success("Pedido removido."); }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

const WHATSAPP_NUMBER = "5567992984837";

function buildPromoMessage(opts: {
  title: string;
  intro: string;
  discount: string;
  products: Product[];
  cta: string;
  siteUrl: string;
}) {
  const { title, intro, discount, products, cta, siteUrl } = opts;
  const lines: string[] = [];
  if (title.trim()) lines.push(`✨ *${title.trim()}* ✨`);
  if (discount.trim()) lines.push(`🏷️ ${discount.trim()}`);
  if (intro.trim()) { lines.push(""); lines.push(intro.trim()); }
  if (products.length) {
    lines.push("");
    lines.push("👗 *Peças selecionadas:*");
    products.forEach((p) => {
      lines.push(`• ${p.name} — Tam. ${p.size} — ${BRL(p.price)}`);
    });
  }
  if (cta.trim()) { lines.push(""); lines.push(cta.trim()); }
  if (siteUrl) { lines.push(""); lines.push(`🛍️ ${siteUrl}`); }
  lines.push("");
  lines.push("— Ateliê Rebrota 🌿");
  return lines.join("\n");
}

function PromotionsSection() {
  const { products } = useProductsStore();
  const [title, setTitle] = useState("Semana Rebrota");
  const [discount, setDiscount] = useState("15% OFF em toda a vitrine");
  const [intro, setIntro] = useState("Peças únicas com história, agora com preços especiais. Corre que é por tempo limitado!");
  const [cta, setCta] = useState("Chame no WhatsApp para reservar a sua 💌");
  const [selected, setSelected] = useState<string[]>([]);
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const selectedProducts = products.filter((p) => selected.includes(p.id));
  const siteUrl = typeof window !== "undefined" ? window.location.origin : "";
  const message = buildPromoMessage({ title, intro, discount, products: selectedProducts, cta, siteUrl });

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const onPickImage = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast.error("Selecione um arquivo de imagem."); return; }
    if (file.size > 15 * 1024 * 1024) { toast.error("Imagem muito grande (máx. 15 MB)."); return; }
    setUploading(true);
    try {
      const url = await fileToCompressedDataUrl(file, 1600, 0.9);
      setImageUrl(url);
      toast.success("Imagem carregada.");
    } catch {
      toast.error("Não foi possível processar a imagem.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const shareWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
  };

  const shareWhatsAppStore = () => {
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
  };

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(message);
      toast.success("Mensagem copiada! Cole no Instagram, stories ou legenda.");
    } catch {
      toast.error("Não foi possível copiar. Selecione manualmente.");
    }
  };

  const openInstagram = () => {
    window.open("https://www.instagram.com/", "_blank");
  };

  const downloadImage = () => {
    if (!imageUrl) return;
    const a = document.createElement("a");
    a.href = imageUrl;
    a.download = `promo-rebrota-${Date.now()}.jpg`;
    a.click();
  };

  return (
    <section className="bg-card border border-border rounded-2xl shadow-[var(--shadow-card)] overflow-hidden">
      <div className="px-6 py-4 border-b border-border">
        <h2 className="font-display text-xl flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-accent" /> Promoções nas redes
        </h2>
        <p className="text-xs text-muted-foreground mt-1">
          Monte a campanha e envie direto para o WhatsApp ou copie para o Instagram.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 p-6">
        {/* Editor */}
        <div className="space-y-4">
          <div>
            <Label htmlFor="promo-title">Título da promoção</Label>
            <Input id="promo-title" value={title} onChange={(e) => setTitle(e.target.value)} className="mt-2 rounded-xl" />
          </div>
          <div>
            <Label htmlFor="promo-discount">Chamada de desconto</Label>
            <Input id="promo-discount" value={discount} onChange={(e) => setDiscount(e.target.value)} className="mt-2 rounded-xl" placeholder="Ex: 20% OFF em vestidos" />
          </div>
          <div>
            <Label htmlFor="promo-intro">Mensagem</Label>
            <Textarea id="promo-intro" value={intro} onChange={(e) => setIntro(e.target.value)} rows={3} className="mt-2 rounded-xl" />
          </div>
          <div>
            <Label htmlFor="promo-cta">Chamada final (CTA)</Label>
            <Input id="promo-cta" value={cta} onChange={(e) => setCta(e.target.value)} className="mt-2 rounded-xl" />
          </div>

          <div>
            <Label>Imagem do card (opcional)</Label>
            <div className="mt-2 flex gap-4 items-start">
              <div
                className="w-24 h-24 rounded-xl border border-input flex-shrink-0 bg-cover bg-center bg-secondary/50 flex items-center justify-center text-xs text-muted-foreground"
                style={imageUrl ? { backgroundImage: `url(${imageUrl})` } : undefined}
              >
                {!imageUrl && "Sem imagem"}
              </div>
              <div className="flex-1 space-y-2">
                <input
                  ref={fileRef} type="file" accept="image/*" className="hidden"
                  onChange={(e) => onPickImage(e.target.files?.[0])}
                />
                <div className="flex gap-2 flex-wrap">
                  <Button type="button" variant="outline" size="sm" className="rounded-full" onClick={() => fileRef.current?.click()} disabled={uploading}>
                    <Upload className="h-4 w-4 mr-2" />
                    {uploading ? "Processando..." : imageUrl ? "Trocar imagem" : "Enviar imagem"}
                  </Button>
                  {imageUrl && (
                    <>
                      <Button type="button" variant="outline" size="sm" className="rounded-full" onClick={downloadImage}>
                        <Download className="h-4 w-4 mr-2" /> Baixar
                      </Button>
                      <Button type="button" variant="ghost" size="sm" className="rounded-full text-destructive hover:text-destructive" onClick={() => setImageUrl(undefined)}>
                        <X className="h-4 w-4 mr-1" /> Remover
                      </Button>
                    </>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  Para o Instagram, baixe a imagem e envie pelo app junto com a legenda copiada.
                </p>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <Label>Peças em destaque ({selected.length})</Label>
              {selected.length > 0 && (
                <Button variant="ghost" size="sm" onClick={() => setSelected([])}>Limpar</Button>
              )}
            </div>
            <div className="mt-2 max-h-56 overflow-y-auto rounded-xl border border-border divide-y divide-border">
              {products.length === 0 ? (
                <div className="p-4 text-sm text-muted-foreground text-center">Nenhuma peça cadastrada.</div>
              ) : products.map((p) => (
                <label key={p.id} className="flex items-center gap-3 px-3 py-2 cursor-pointer hover:bg-secondary/40">
                  <Checkbox checked={selected.includes(p.id)} onCheckedChange={() => toggle(p.id)} />
                  <div className="flex-1 flex items-center gap-2 min-w-0">
                    <div
                      className="w-7 h-8 rounded flex-shrink-0 bg-cover bg-center"
                      style={p.imageUrl
                        ? { backgroundImage: `url(${p.imageUrl})` }
                        : { background: `linear-gradient(140deg, ${p.tone}, color-mix(in oklab, ${p.tone} 70%, white))` }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm truncate">{p.name}</div>
                      <div className="text-xs text-muted-foreground">Tam. {p.size} · {BRL(p.price)}</div>
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Preview + actions */}
        <div className="space-y-4">
          <div>
            <Label>Prévia da mensagem</Label>
            <div className="mt-2 rounded-xl border border-border bg-secondary/30 p-4 whitespace-pre-wrap text-sm min-h-[200px] font-[system-ui]">
              {message}
            </div>
          </div>

          <div className="space-y-2">
            <Button onClick={shareWhatsApp} className="w-full rounded-full bg-[#25D366] hover:bg-[#1fb356] text-white">
              <MessageCircle className="h-4 w-4 mr-2" /> Enviar no WhatsApp
            </Button>
            <Button onClick={shareWhatsAppStore} variant="outline" className="w-full rounded-full">
              <MessageCircle className="h-4 w-4 mr-2" /> Enviar ao número da loja
            </Button>
            <Button onClick={copyMessage} variant="outline" className="w-full rounded-full">
              <Copy className="h-4 w-4 mr-2" /> Copiar legenda
            </Button>
            <Button onClick={openInstagram} variant="outline" className="w-full rounded-full">
              <Instagram className="h-4 w-4 mr-2" /> Abrir Instagram
            </Button>
            <p className="text-xs text-muted-foreground pt-2">
              💡 O Instagram não permite postar direto pelo navegador. Copie a legenda, baixe a imagem e cole no app para publicar no feed ou stories.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}



function TaxonomyCard({ title, icon, items, placeholder, kind }: {
  title: string; icon: React.ReactNode; items: string[]; placeholder: string; kind: "category" | "size";
}) {
  const store = useProductsStore();
  const [val, setVal] = useState("");
  const add = kind === "category" ? store.addCategory : store.addSize;
  const del = kind === "category" ? store.deleteCategory : store.deleteSize;
  const inUseBy = (name: string) => store.products.filter((p) => (kind === "category" ? p.category : p.size) === name).length;

  return (
    <section className="bg-card border border-border rounded-2xl shadow-[var(--shadow-card)] p-6">
      <h2 className="font-display text-xl flex items-center gap-2">{icon} {title}</h2>
      <form
        className="flex gap-2 mt-4"
        onSubmit={(e) => {
          e.preventDefault();
          const v = val.trim();
          if (!v) return;
          if (items.includes(v)) { toast.error("Já existe."); return; }
          add(v); setVal(""); toast.success("Adicionado.");
        }}
      >
        <Input value={val} onChange={(e) => setVal(e.target.value)} placeholder={placeholder} className="rounded-full" />
        <Button type="submit" className="rounded-full"><Plus className="h-4 w-4" /></Button>
      </form>
      <ul className="mt-5 space-y-2">
        {items.map((it) => {
          const uses = inUseBy(it);
          return (
            <li key={it} className="flex items-center justify-between bg-secondary/50 rounded-full pl-4 pr-1.5 py-1.5">
              <span className="text-sm">{it}</span>
              <div className="flex items-center gap-2">
                {uses > 0 && <span className="text-xs text-muted-foreground">{uses} peça{uses > 1 ? "s" : ""}</span>}
                <Button
                  size="icon" variant="ghost" className="h-7 w-7 text-destructive hover:text-destructive rounded-full"
                  onClick={() => {
                    if (uses > 0) { toast.error(`Em uso por ${uses} peça(s). Edite-as primeiro.`); return; }
                    if (confirm(`Remover "${it}"?`)) { del(it); toast.success("Removido."); }
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

type FormState = Omit<Product, "id">;

const EMPTY: FormState = {
  name: "", price: 0, category: "", size: "", condition: "Seminovo",
  color: "", tone: "#7a2e2e", description: "", stock: 1, measurements: {},
};

async function fileToCompressedDataUrl(file: File, maxDim = 1000, quality = 0.82): Promise<string> {
  const dataUrl: string = await new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
  // SVGs: use as-is
  if (file.type === "image/svg+xml") return dataUrl;
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = () => reject(new Error("Falha ao ler imagem"));
    i.src = dataUrl;
  });
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const w = Math.round(img.width * scale);
  const h = Math.round(img.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return dataUrl;
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL("image/jpeg", quality);
}

function ProductDialog({ product, trigger }: { product?: Product; trigger: React.ReactNode }) {
  const { categories, sizes, addProduct, updateProduct } = useProductsStore();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setForm(product
        ? { ...product }
        : { ...EMPTY, category: categories[0] ?? "", size: sizes[0] ?? "" });
    }
  }, [open, product, categories, sizes]);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((f) => ({ ...f, [k]: v }));

  const onPickImage = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast.error("Selecione um arquivo de imagem."); return; }
    if (file.size > 15 * 1024 * 1024) { toast.error("Imagem muito grande (máx. 15 MB)."); return; }
    setUploading(true);
    try {
      const url = await fileToCompressedDataUrl(file);
      set("imageUrl", url);
      toast.success("Foto carregada.");
    } catch {
      toast.error("Não foi possível processar a imagem.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">{product ? "Editar peça" : "Nova peça"}</DialogTitle>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!form.name || !form.category || !form.size || form.price <= 0) {
              toast.error("Preencha nome, categoria, tamanho e preço.");
              return;
            }
            if (product) { updateProduct(product.id, form); toast.success("Peça atualizada."); }
            else { addProduct(form); toast.success("Peça adicionada."); }
            setOpen(false);
          }}
        >
          <div>
            <Label>Foto da peça</Label>
            <div className="mt-2 flex gap-4 items-start">
              <div
                className="w-24 h-28 rounded-xl border border-input flex-shrink-0 bg-cover bg-center flex items-center justify-center text-xs text-muted-foreground"
                style={form.imageUrl
                  ? { backgroundImage: `url(${form.imageUrl})` }
                  : { background: `linear-gradient(140deg, ${form.tone}, color-mix(in oklab, ${form.tone} 70%, white))` }}
              >
                {!form.imageUrl && <span className="text-white/90 font-display text-center px-2">Sem foto</span>}
              </div>
              <div className="flex-1 space-y-2">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => onPickImage(e.target.files?.[0])}
                />
                <div className="flex gap-2 flex-wrap">
                  <Button
                    type="button" variant="outline" size="sm" className="rounded-full"
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    {uploading ? "Processando..." : form.imageUrl ? "Trocar foto" : "Enviar foto"}
                  </Button>
                  {form.imageUrl && (
                    <Button
                      type="button" variant="ghost" size="sm" className="rounded-full text-destructive hover:text-destructive"
                      onClick={() => set("imageUrl", undefined)}
                    >
                      <X className="h-4 w-4 mr-1" /> Remover
                    </Button>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  JPG, PNG ou WebP. A imagem é redimensionada para até 1000px e salva no navegador.
                </p>
              </div>
            </div>
          </div>

          <div>
            <Label htmlFor="name">Nome</Label>
            <Input id="name" value={form.name} onChange={(e) => set("name", e.target.value)} className="mt-2 rounded-xl" required />
          </div>


          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label htmlFor="price">Preço (R$)</Label>
              <Input id="price" type="number" min={0} step={1} value={form.price} onChange={(e) => set("price", Number(e.target.value))} className="mt-2 rounded-xl" required />
            </div>
            <div>
              <Label htmlFor="stock">Estoque</Label>
              <Input
                id="stock" type="number" min={0} step={1}
                value={form.stock}
                onChange={(e) => set("stock", Math.max(0, Number(e.target.value) || 0))}
                className="mt-2 rounded-xl" required
              />
            </div>
            <div>
              <Label htmlFor="color">Cor</Label>
              <Input id="color" value={form.color} onChange={(e) => set("color", e.target.value)} className="mt-2 rounded-xl" placeholder="Ex: Bordô" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Categoria</Label>
              <Select value={form.category} onValueChange={(v) => set("category", v)}>
                <SelectTrigger className="mt-2 rounded-xl"><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>
                  {categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Tamanho</Label>
              <Select value={form.size} onValueChange={(v) => set("size", v)}>
                <SelectTrigger className="mt-2 rounded-xl"><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>
                  {sizes.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Condição</Label>
              <Select value={form.condition} onValueChange={(v) => set("condition", v as Product["condition"])}>
                <SelectTrigger className="mt-2 rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {conditions.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="tone">Cor do card</Label>
              <div className="mt-2 flex gap-2 items-center">
                <input
                  id="tone"
                  type="color"
                  value={form.tone}
                  onChange={(e) => set("tone", e.target.value)}
                  className="h-10 w-14 rounded-xl border border-input bg-background cursor-pointer"
                />
                <Input value={form.tone} onChange={(e) => set("tone", e.target.value)} className="rounded-xl" />
              </div>
            </div>
          </div>

          <div>
            <Label htmlFor="desc">Descrição</Label>
            <Textarea id="desc" value={form.description} onChange={(e) => set("description", e.target.value)} rows={3} className="mt-2 rounded-xl" />
          </div>

          <div>
            <Label>Medidas da peça (cm)</Label>
            <p className="text-xs text-muted-foreground mt-1">Preencha apenas as que fizerem sentido para a peça. Deixe em branco para omitir.</p>
            <div className="mt-3 grid grid-cols-3 gap-3">
              {[
                { key: "busto", label: "Busto" },
                { key: "cintura", label: "Cintura" },
                { key: "quadril", label: "Quadril" },
                { key: "comprimento", label: "Comprimento" },
                { key: "largura", label: "Largura" },
                { key: "ombro", label: "Ombro" },
                { key: "manga", label: "Manga" },
              ].map(({ key, label }) => (
                <div key={key}>
                  <Label htmlFor={`ms-${key}`} className="text-xs text-muted-foreground">{label}</Label>
                  <Input
                    id={`ms-${key}`}
                    type="number"
                    min={0}
                    step={0.5}
                    value={form.measurements?.[key as keyof Product["measurements"]] ?? ""}
                    onChange={(e) => {
                      const v = e.target.value;
                      const num = v === "" ? undefined : Number(v);
                      set("measurements", { ...form.measurements, [key]: num });
                    }}
                    className="mt-1 rounded-xl"
                    placeholder="cm"
                  />
                </div>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button type="submit" className="rounded-full">{product ? "Salvar alterações" : "Adicionar peça"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function AudienceSection() {
  const { products } = useProductsStore();
  const { customers } = useCustomers();
  const [size, setSize] = useState("all");
  const [color, setColor] = useState("all");
  const [category, setCategory] = useState("all");
  const [promo, setPromo] = useState("Chegaram novidades no seu estilo com 15% OFF! Quer ver antes de todo mundo?");

  const colors = Array.from(new Set(products.map((p) => p.color))).sort();
  const sizes = Array.from(new Set(products.map((p) => p.size))).sort();
  const categories = Array.from(new Set(products.map((p) => p.category))).sort();

  const matchPref = (list: string[], v: string) => v === "all" || list.length === 0 || list.includes(v);
  const audience = customers.filter(
    (c) =>
      c.prefs.optIn &&
      matchPref(c.prefs.sizes, size) &&
      matchPref(c.prefs.colors, color) &&
      matchPref(c.prefs.categories, category),
  );

  const sendTo = (name: string, whatsapp: string) => {
    const text = `Oi, ${name.split(" ")[0]}! ✨\n\n${promo}\n\nAteliê Rebrota 🌿`;
    window.open(`https://wa.me/55${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`, "_blank");
  };

  return (
    <section className="rounded-2xl border border-border bg-background p-6">
      <div className="flex items-center gap-2">
        <Users className="h-4 w-4 text-accent" />
        <h2 className="font-display text-lg">Clientes e público-alvo</h2>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        Filtre pelos cadastros que aceitaram receber promoções e envie a mensagem direcionada.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {[
          { label: "Tamanho", value: size, set: setSize, opts: sizes },
          { label: "Cor", value: color, set: setColor, opts: colors },
          { label: "Categoria", value: category, set: setCategory, opts: categories },
        ].map((f) => (
          <div key={f.label} className="space-y-2">
            <Label>{f.label}</Label>
            <Select value={f.value} onValueChange={f.set}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                {f.opts.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        ))}
      </div>

      <div className="mt-4 space-y-2">
        <Label htmlFor="promo-msg">Mensagem da promoção</Label>
        <Textarea id="promo-msg" rows={3} maxLength={600} value={promo} onChange={(e) => setPromo(e.target.value)} />
      </div>

      <div className="mt-4 flex items-center justify-between">
        <Badge variant="secondary" className="rounded-full font-normal">
          {audience.length} de {customers.length} cliente(s) no alvo
        </Badge>
      </div>

      <div className="mt-3 rounded-xl border border-border divide-y divide-border">
        {customers.length === 0 ? (
          <div className="p-6 text-center text-sm text-muted-foreground">Nenhum cliente cadastrado ainda.</div>
        ) : audience.length === 0 ? (
          <div className="p-6 text-center text-sm text-muted-foreground">Nenhum cliente com esse perfil.</div>
        ) : audience.map((c) => (
          <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 p-3">
            <div className="min-w-0">
              <div className="text-sm font-medium truncate">{c.name}</div>
              <div className="text-xs text-muted-foreground truncate">{c.email} · {c.whatsapp || "sem WhatsApp"}</div>
              <div className="mt-1 flex flex-wrap gap-1">
                {[...c.prefs.categories, ...c.prefs.sizes, ...c.prefs.colors].slice(0, 6).map((t) => (
                  <Badge key={t} variant="outline" className="rounded-full font-normal text-[11px]">{t}</Badge>
                ))}
                <Badge variant="outline" className="rounded-full font-normal text-[11px]">até {BRL(c.prefs.maxPrice)}</Badge>
              </div>
            </div>
            <Button size="sm" className="rounded-full" disabled={!c.whatsapp} onClick={() => sendTo(c.name, c.whatsapp)}>
              <MessageCircle className="h-4 w-4 mr-2" /> Enviar
            </Button>
          </div>
        ))}
      </div>
    </section>
  );
}
