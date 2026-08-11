import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ShoppingBag, Search, Trash2, Plus, Minus, Leaf, Instagram, Mail, MapPin, Phone, Menu } from "lucide-react";
import heroImg from "@/assets/hero.jpg";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetFooter } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { toast } from "sonner";
import { useCart } from "@/lib/cart";
import { useOrders } from "@/lib/orders-store";
import { useProductsStore } from "@/lib/products-store";
import { type Product } from "@/lib/products";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: Page,
});

const BRL = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function Page() {
  return (
    <div className="min-h-screen">
      <Header />
      <Hero />
      <Vitrine />
      <Contato />
      <Footer />
    </div>
  );
}

function Header() {
  const { count } = useCart();
  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-background/80 border-b border-border">
      <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
        <a href="#top" className="flex items-center gap-2">
          <Leaf className="h-5 w-5 text-accent" />
          <span className="font-display text-xl">Ateliê Rebrota</span>
        </a>
        <nav className="hidden md:flex items-center gap-8 text-sm">
          <a href="#vitrine" className="hover:text-primary transition-colors">Vitrine</a>
          <Link to="/pedidos" className="hover:text-primary transition-colors">Meus pedidos</Link>
          <Link to="/conta" className="hover:text-primary transition-colors">Minha conta</Link>
          <a href="#sobre" className="hover:text-primary transition-colors">Sobre</a>
          <a href="#contato" className="hover:text-primary transition-colors">Contato</a>
        </nav>
        <div className="flex items-center gap-2">
          <CartSheet>
            <Button variant="outline" className="relative rounded-full">
              <ShoppingBag className="h-4 w-4" />
              <span className="ml-2 hidden sm:inline">Sacola</span>
              {count > 0 && (
                <span className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-semibold">
                  {count}
                </span>
              )}
            </Button>
          </CartSheet>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}

function MobileMenu() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" className="rounded-full md:hidden" aria-label="Abrir menu">
          <Menu className="h-4 w-4" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-72">
        <SheetHeader>
          <SheetTitle className="font-display text-2xl">Menu</SheetTitle>
        </SheetHeader>
        <nav className="mt-8 flex flex-col gap-1 text-base">
          <a href="#vitrine" onClick={close} className="rounded-xl px-3 py-3 hover:bg-secondary transition-colors">Vitrine</a>
          <Link to="/pedidos" onClick={close} className="rounded-xl px-3 py-3 hover:bg-secondary transition-colors">Meus pedidos</Link>
          <Link to="/conta" onClick={close} className="rounded-xl px-3 py-3 hover:bg-secondary transition-colors">Minha conta</Link>
          <a href="#sobre" onClick={close} className="rounded-xl px-3 py-3 hover:bg-secondary transition-colors">Sobre</a>
          <a href="#contato" onClick={close} className="rounded-xl px-3 py-3 hover:bg-secondary transition-colors">Contato</a>
        </nav>
      </SheetContent>
    </Sheet>
  );
}


function Hero() {
  return (
    <section id="top" className="relative overflow-hidden">
      <div className="mx-auto max-w-6xl px-6 pt-16 pb-20 grid md:grid-cols-2 gap-12 items-center">
        <div>
          <Badge variant="secondary" className="rounded-full px-3 py-1 mb-6">
            <Leaf className="h-3 w-3 mr-1 text-accent" /> Moda circular · Curadoria brasileira
          </Badge>
          <h1 className="font-display text-5xl md:text-6xl leading-[1.05] text-foreground">
            Peças com <em className="text-primary not-italic">história</em>,<br />
            estilo com propósito.
          </h1>
          <p className="mt-6 text-lg text-muted-foreground max-w-md">
            Um brechó curado com carinho. Roupas selecionadas, higienizadas e prontas
            para começar um novo capítulo no seu guarda-roupa.
          </p>
          <div className="mt-8 flex gap-3">
            <Button asChild size="lg" className="rounded-full">
              <a href="#vitrine">Ver a vitrine</a>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-full">
              <a href="#contato">Fale com a gente</a>
            </Button>
          </div>
          <div className="mt-10 flex gap-8 text-sm text-muted-foreground">
            <div><div className="font-display text-2xl text-foreground">+300</div>peças novas por mês</div>
            <div><div className="font-display text-2xl text-foreground">98%</div>clientes satisfeitas</div>
            <div><div className="font-display text-2xl text-foreground">6</div>anos de brechó</div>
          </div>
        </div>
        <div className="relative">
          <div className="absolute -inset-4 bg-primary/10 rounded-3xl rotate-2" />
          <img
            src={heroImg}
            alt="Peças de brechó em araras de madeira sob luz natural"
            width={1600}
            height={1000}
            className="relative rounded-3xl object-cover w-full aspect-[4/3] shadow-[var(--shadow-soft)]"
          />
        </div>
      </div>
    </section>
  );
}

function Vitrine() {
  const { products, categories, sizes } = useProductsStore();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("Todos");
  const [size, setSize] = useState<string>("Todos");
  const [max, setMax] = useState(200);

  const filtered = useMemo(() => products.filter((p: Product) => {
    if (cat !== "Todos" && p.category !== cat) return false;
    if (size !== "Todos" && p.size !== size) return false;
    if (p.price > max) return false;
    if (q && !`${p.name} ${p.color} ${p.description}`.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  }), [products, q, cat, size, max]);

  return (
    <section id="vitrine" className="mx-auto max-w-6xl px-6 py-20">
      <div className="flex items-end justify-between flex-wrap gap-4 mb-10">
        <div>
          <p className="text-sm text-accent font-medium uppercase tracking-wider">Vitrine</p>
          <h2 className="font-display text-4xl md:text-5xl mt-2">Achadinhos da semana</h2>
        </div>
        <p className="text-sm text-muted-foreground">{filtered.length} {filtered.length === 1 ? "peça" : "peças"} disponíveis</p>
      </div>

      <div className="grid md:grid-cols-[260px_1fr] gap-8">
        {/* Filters */}
        <aside className="md:sticky md:top-24 h-fit bg-card border border-border rounded-2xl p-6 space-y-6 shadow-[var(--shadow-card)]">
          <div>
            <Label htmlFor="q" className="text-xs uppercase tracking-wider text-muted-foreground">Buscar</Label>
            <div className="relative mt-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input id="q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ex: vestido floral" className="pl-9 rounded-full" />
            </div>
          </div>

          <div>
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">Categoria</Label>
            <Select value={cat} onValueChange={setCat}>
              <SelectTrigger className="mt-2 rounded-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Todos">Todos</SelectItem>
                {categories.map((c: string) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">Tamanho</Label>
            <Select value={size} onValueChange={setSize}>
              <SelectTrigger className="mt-2 rounded-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Todos">Todos</SelectItem>
                {sizes.map((s: string) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Preço máximo</Label>
              <span className="text-sm font-medium">{BRL(max)}</span>
            </div>
            <Slider value={[max]} onValueChange={(v) => setMax(v[0])} min={30} max={200} step={5} className="mt-4" />
          </div>

          <Button
            variant="ghost"
            className="w-full text-muted-foreground"
            onClick={() => { setQ(""); setCat("Todos"); setSize("Todos"); setMax(200); }}
          >
            Limpar filtros
          </Button>
        </aside>

        {/* Grid */}
        <div>
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-16 text-center text-muted-foreground">
              Nenhuma peça encontrada com esses filtros. Tente ajustar a busca.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((p: Product) => <ProductCard key={p.id} p={p} />)}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function ProductCard({ p }: { p: Product }) {
  const { add, items } = useCart();
  const inCart = items.find((i) => i.product.id === p.id)?.qty ?? 0;
  const soldOut = p.stock <= 0;
  const reachedMax = inCart >= p.stock;
  return (
    <article className="group bg-card border border-border rounded-2xl overflow-hidden shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-soft)] transition-all hover:-translate-y-1">
      <Link
        to="/produtos/$id"
        params={{ id: p.id }}
        className="block aspect-[4/5] relative overflow-hidden"
        style={p.imageUrl ? undefined : { background: `linear-gradient(140deg, ${p.tone}, color-mix(in oklab, ${p.tone} 70%, white))` }}
      >
        {p.imageUrl ? (
          <img
            src={p.imageUrl}
            alt={p.name}
            loading="lazy"
            className={`absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${soldOut ? "grayscale opacity-70" : ""}`}
          />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center font-display text-white/95 text-3xl text-center px-6 leading-tight drop-shadow-md">
            {p.name.split(" ").slice(0, 2).join(" ")}
          </span>
        )}
        <Badge className="absolute top-3 left-3 rounded-full bg-background/90 text-foreground hover:bg-background/90 border-0">
          {p.condition}
        </Badge>
        {soldOut ? (
          <Badge className="absolute top-3 right-3 rounded-full bg-destructive text-destructive-foreground hover:bg-destructive border-0">
            Esgotado
          </Badge>
        ) : p.stock <= 2 ? (
          <Badge className="absolute top-3 right-3 rounded-full bg-accent text-accent-foreground hover:bg-accent border-0">
            Últimas {p.stock}
          </Badge>
        ) : null}
      </Link>
      <div className="p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-lg leading-tight">
              <Link to="/produtos/$id" params={{ id: p.id }} className="hover:text-primary transition-colors">
                {p.name}
              </Link>
            </h3>
            <p className="text-xs text-muted-foreground mt-1">{p.category} · Tam. {p.size} · {p.color}</p>
          </div>
          <span className="font-display text-lg text-primary whitespace-nowrap">{BRL(p.price)}</span>
        </div>
        <p className="text-sm text-muted-foreground mt-3 line-clamp-2">{p.description}</p>
        <Button
          className="w-full mt-4 rounded-full"
          disabled={soldOut || reachedMax}
          onClick={() => {
            if (soldOut) return;
            if (reachedMax) { toast.error(`Apenas ${p.stock} em estoque.`); return; }
            add(p);
            toast.success(`${p.name} adicionada à sacola`);
          }}
        >
          <ShoppingBag className="h-4 w-4 mr-2" />
          {soldOut ? "Esgotado" : reachedMax ? "Máximo em estoque" : "Adicionar"}
        </Button>
      </div>
    </article>
  );
}

function CartSheet({ children }: { children: React.ReactNode }) {
  const { items, setQty, remove, total, clear } = useCart();
  const { addOrder } = useOrders();
  return (
    <Sheet>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="flex flex-col w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="font-display text-2xl">Sua sacola</SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto -mx-6 px-6 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="text-center text-muted-foreground py-16">
              <ShoppingBag className="h-10 w-10 mx-auto mb-3 opacity-40" />
              Sua sacola está vazia.<br />Que tal dar uma olhada na vitrine?
            </div>
          ) : items.map((i) => (
            <div key={i.product.id} className="flex gap-3 items-center">
              <div
                className="w-16 h-20 rounded-lg flex-shrink-0 overflow-hidden bg-cover bg-center"
                style={i.product.imageUrl
                  ? { backgroundImage: `url(${i.product.imageUrl})` }
                  : { background: `linear-gradient(140deg, ${i.product.tone}, color-mix(in oklab, ${i.product.tone} 70%, white))` }}
              />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{i.product.name}</p>
                <p className="text-xs text-muted-foreground">Tam. {i.product.size}</p>
                <div className="flex items-center gap-2 mt-2">
                  <Button size="icon" variant="outline" className="h-7 w-7 rounded-full" onClick={() => setQty(i.product.id, i.qty - 1)}>
                    <Minus className="h-3 w-3" />
                  </Button>
                  <span className="text-sm w-5 text-center">{i.qty}</span>
                  <Button
                    size="icon" variant="outline" className="h-7 w-7 rounded-full"
                    disabled={i.qty >= i.product.stock}
                    onClick={() => {
                      if (i.qty >= i.product.stock) { toast.error(`Apenas ${i.product.stock} em estoque.`); return; }
                      setQty(i.product.id, i.qty + 1);
                    }}
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium text-sm">{BRL(i.product.price * i.qty)}</p>
                <button className="text-xs text-muted-foreground hover:text-destructive mt-1 inline-flex items-center gap-1" onClick={() => remove(i.product.id)}>
                  <Trash2 className="h-3 w-3" /> Remover
                </button>
              </div>
            </div>
          ))}
        </div>
        {items.length > 0 && (
          <SheetFooter className="border-t border-border pt-4">
            <div className="w-full space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total</span>
                <span className="font-display text-2xl text-primary">{BRL(total)}</span>
              </div>
              <Button className="w-full rounded-full" size="lg" onClick={() => {
                const order = addOrder({
                  items: items.map((it) => ({
                    productId: it.product.id,
                    name: it.product.name,
                    size: it.product.size,
                    price: it.product.price,
                    qty: it.qty,
                    imageUrl: it.product.imageUrl,
                  })),
                  total,
                });
                const lines = items.map((it) => `• ${it.product.name} (ID ${it.product.id}) — ${it.qty}x ${BRL(it.product.price)}`).join("\n");
                const msg = `Olá! Gostaria de finalizar meu pedido ${order.id} no Ateliê Rebrota:\n\n${lines}\n\nTotal: ${BRL(total)}`;
                window.open(`https://wa.me/5567992984837?text=${encodeURIComponent(msg)}`, "_blank");
                toast.success(`Pedido ${order.id} registrado! Abrindo WhatsApp...`);
                clear();
              }}>
                Finalizar pelo WhatsApp
              </Button>
              <Button variant="ghost" className="w-full" onClick={clear}>Esvaziar sacola</Button>
            </div>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}

function Contato() {
  const [sending, setSending] = useState(false);
  return (
    <section id="contato" className="bg-secondary/40 border-y border-border">
      <div className="mx-auto max-w-6xl px-6 py-20 grid md:grid-cols-2 gap-12">
        <div>
          <p className="text-sm text-accent font-medium uppercase tracking-wider">Contato</p>
          <h2 id="sobre" className="font-display text-4xl md:text-5xl mt-2">Vamos conversar?</h2>
          <p className="mt-4 text-muted-foreground max-w-md">
            Tirar uma dúvida, reservar uma peça ou trazer roupinhas para consignação?
            A gente adora um bom papo — chama pela gente.
          </p>
          <div className="mt-8 space-y-4">
            <a href="mailto:ola@atelierebrota.com.br" className="flex items-center gap-3 text-sm hover:text-primary transition-colors">
              <span className="h-10 w-10 rounded-full bg-background border border-border flex items-center justify-center">
                <Mail className="h-4 w-4" />
              </span>
              ola@atelierebrota.com.br
            </a>
            <a href="tel:+5511999999999" className="flex items-center gap-3 text-sm hover:text-primary transition-colors">
              <span className="h-10 w-10 rounded-full bg-background border border-border flex items-center justify-center">
                <Phone className="h-4 w-4" />
              </span>
              (11) 99999-9999
            </a>
            <div className="flex items-center gap-3 text-sm">
              <span className="h-10 w-10 rounded-full bg-background border border-border flex items-center justify-center">
                <MapPin className="h-4 w-4" />
              </span>
              Rua das Palmeiras, 128 — Vila Madalena, São Paulo
            </div>
            <a href="#" className="flex items-center gap-3 text-sm hover:text-primary transition-colors">
              <span className="h-10 w-10 rounded-full bg-background border border-border flex items-center justify-center">
                <Instagram className="h-4 w-4" />
              </span>
              @atelie.rebrota
            </a>
          </div>
        </div>

        <form
          className="bg-card rounded-2xl p-8 border border-border shadow-[var(--shadow-card)] space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setSending(true);
            setTimeout(() => {
              toast.success("Mensagem enviada! Responderemos em breve 💌");
              (e.target as HTMLFormElement).reset();
              setSending(false);
            }, 700);
          }}
        >
          <div>
            <Label htmlFor="nome">Seu nome</Label>
            <Input id="nome" required className="mt-2 rounded-xl" placeholder="Como podemos te chamar?" />
          </div>
          <div>
            <Label htmlFor="email">E-mail</Label>
            <Input id="email" type="email" required className="mt-2 rounded-xl" placeholder="voce@email.com" />
          </div>
          <div>
            <Label htmlFor="msg">Mensagem</Label>
            <Textarea id="msg" required rows={5} className="mt-2 rounded-xl" placeholder="Conta pra gente..." />
          </div>
          <Button type="submit" className="w-full rounded-full" size="lg" disabled={sending}>
            {sending ? "Enviando..." : "Enviar mensagem"}
          </Button>
        </form>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="mx-auto max-w-6xl px-6 py-10 flex flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground">
      <div className="flex items-center gap-2">
        <Leaf className="h-4 w-4 text-accent" />
        <span>© {new Date().getFullYear()} Ateliê Rebrota. Roupas que continuam.</span>
      </div>
      <div className="flex items-center gap-4">
        <span>Feito com carinho em São Paulo.</span>
        <Link to="/admin" className="hover:text-primary transition-colors underline-offset-4 hover:underline">Admin</Link>
      </div>
    </footer>
  );
}
