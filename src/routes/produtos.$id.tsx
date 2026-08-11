import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowLeft, ShoppingBag, Leaf, Check, Ruler, Tag, Sparkles, Info as InfoIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { useCart } from "@/lib/cart";
import { useProductsStore } from "@/lib/products-store";
import { type Product, type Measurements } from "@/lib/products";

export const Route = createFileRoute("/produtos/$id")({
  component: ProductDetailPage,
});

const BRL = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function ProductDetailPage() {
  const { id } = Route.useParams();
  const { products } = useProductsStore();
  const navigate = useNavigate();
  const product = products.find((p) => p.id === id);

  const related = useMemo(() => {
    if (!product) return [];
    return products.filter((p) => p.id !== product.id && p.category === product.category).slice(0, 3);
  }, [products, product]);

  if (!product) {
    return (
      <div className="min-h-screen">
        <SimpleHeader />
        <div className="mx-auto max-w-3xl px-6 py-24 text-center">
          <h1 className="font-display text-4xl">Peça não encontrada</h1>
          <p className="mt-3 text-muted-foreground">Talvez ela já tenha achado um novo lar.</p>
          <Button asChild className="mt-8 rounded-full">
            <Link to="/">Voltar para a vitrine</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <SimpleHeader />
      <div className="mx-auto max-w-6xl px-6 pt-8">
        <button
          onClick={() => navigate({ to: "/", hash: "vitrine" })}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Voltar para a vitrine
        </button>
      </div>

      <section className="mx-auto max-w-6xl px-6 py-10 grid md:grid-cols-2 gap-12">
        <Gallery product={product} />
        <Info product={product} />
      </section>

      {related.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 pb-20">
          <h2 className="font-display text-3xl mb-6">Você também pode gostar</h2>
          <div className="grid sm:grid-cols-3 gap-6">
            {related.map((p) => (
              <Link
                key={p.id}
                to="/produtos/$id"
                params={{ id: p.id }}
                className="group bg-card border border-border rounded-2xl overflow-hidden shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-soft)] transition-all hover:-translate-y-1"
              >
                <div
                  className="aspect-[4/5] relative overflow-hidden"
                  style={p.imageUrl ? undefined : { background: `linear-gradient(140deg, ${p.tone}, color-mix(in oklab, ${p.tone} 70%, white))` }}
                >
                  {p.imageUrl && (
                    <img src={p.imageUrl} alt={p.name} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  )}
                </div>
                <div className="p-4 flex items-center justify-between">
                  <div>
                    <p className="font-display text-base leading-tight">{p.name}</p>
                    <p className="text-xs text-muted-foreground">Tam. {p.size}</p>
                  </div>
                  <span className="font-display text-primary">{BRL(p.price)}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function SimpleHeader() {
  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-background/80 border-b border-border">
      <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <Leaf className="h-5 w-5 text-accent" />
          <span className="font-display text-xl">Ateliê Rebrota</span>
        </Link>
        <Link to="/" hash="vitrine" className="text-sm hover:text-primary transition-colors">
          Ver toda a vitrine
        </Link>
      </div>
    </header>
  );
}

function Gallery({ product }: { product: Product }) {
  const hasImage = !!product.imageUrl;
  // Simulated multiple views using the same image
  const views = hasImage
    ? [product.imageUrl!, product.imageUrl!, product.imageUrl!]
    : [];
  const [active, setActive] = useState(0);

  return (
    <div>
      <div
        className="relative aspect-[4/5] rounded-3xl overflow-hidden shadow-[var(--shadow-soft)]"
        style={hasImage ? undefined : { background: `linear-gradient(140deg, ${product.tone}, color-mix(in oklab, ${product.tone} 60%, white))` }}
      >
        {hasImage ? (
          <img src={views[active]} alt={product.name} className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center font-display text-white/95 text-5xl text-center px-8 leading-tight drop-shadow-lg">
            {product.name}
          </span>
        )}
        <Badge className="absolute top-4 left-4 rounded-full bg-background/95 text-foreground hover:bg-background border-0">
          {product.condition}
        </Badge>
      </div>
      {hasImage && (
        <div className="mt-4 grid grid-cols-3 gap-3">
          {views.map((src, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={`aspect-square rounded-xl overflow-hidden border-2 transition-all ${active === i ? "border-primary" : "border-transparent opacity-70 hover:opacity-100"}`}
            >
              <img src={src} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function whatsappLink(product: Product) {
  const phone = "5567992984837";
  const message = `Olá! Vi no site o item: ${product.name} (ID: ${product.id}) e gostaria de mais informações.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

function Info({ product }: { product: Product }) {
  const { add, items } = useCart();
  const inCart = items.find((i) => i.product.id === product.id)?.qty ?? 0;
  const soldOut = product.stock <= 0;
  const reachedMax = inCart >= product.stock;
  const stockLabel = soldOut
    ? "Esgotado"
    : product.stock === 1
      ? "Somente 1 disponível"
      : `${product.stock} disponíveis`;
  return (
    <div className="flex flex-col">
      <p className="text-sm text-accent font-medium uppercase tracking-wider">{product.category}</p>
      <h1 className="font-display text-4xl md:text-5xl mt-2 leading-tight">{product.name}</h1>
      <p className="font-display text-3xl text-primary mt-4">{BRL(product.price)}</p>

      <p className="mt-6 text-muted-foreground leading-relaxed">{product.description}</p>

      <dl className="mt-8 grid grid-cols-2 gap-4">
        <Detail icon={<Ruler className="h-4 w-4" />} label="Tamanho" value={product.size} />
        <Detail icon={<Tag className="h-4 w-4" />} label="Cor" value={product.color} />
        <Detail icon={<Sparkles className="h-4 w-4" />} label="Condição" value={product.condition} />
        <Detail icon={<Check className="h-4 w-4" />} label="Estoque" value={stockLabel} />
      </dl>

      <MeasurementsGuide measurements={product.measurements} />

      <div className="mt-8 flex flex-col sm:flex-row gap-3">
        <Button
          size="lg"
          className="flex-1 rounded-full"
          disabled={soldOut || reachedMax}
          onClick={() => {
            if (soldOut) return;
            if (reachedMax) { toast.error(`Apenas ${product.stock} em estoque.`); return; }
            add(product);
            toast.success(`${product.name} adicionada à sacola`);
          }}
        >
          <ShoppingBag className="h-4 w-4 mr-2" />
          {soldOut ? "Peça esgotada" : reachedMax ? "Máximo em estoque" : "Adicionar ao carrinho"}
        </Button>
        <Button asChild size="lg" variant="outline" className="rounded-full">
          <a href={whatsappLink(product)} target="_blank" rel="noopener noreferrer">Falar com a loja</a>
        </Button>
      </div>

      <div className="mt-8 rounded-2xl bg-secondary/40 border border-border p-5 text-sm text-muted-foreground">
        <p className="flex items-start gap-2">
          <Leaf className="h-4 w-4 text-accent mt-0.5 shrink-0" />
          Todas as peças são higienizadas antes de chegar até você. Trocas em até 7 dias após o recebimento.
        </p>
      </div>
    </div>
  );
}

function MeasurementsGuide({ measurements }: { measurements?: Measurements }) {
  const entries = measurements
    ? Object.entries(measurements).filter(([, v]) => typeof v === "number")
    : [];
  if (entries.length === 0) return null;

  const labels: Record<keyof Measurements, string> = {
    busto: "Busto",
    cintura: "Cintura",
    quadril: "Quadril",
    comprimento: "Comprimento",
    largura: "Largura",
    ombro: "Ombro",
    manga: "Manga",
  };

  return (
    <div className="mt-8 rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
      <div className="flex items-center justify-between gap-4">
        <h3 className="font-display text-lg flex items-center gap-2">
          <Ruler className="h-5 w-5 text-accent" /> Guia de medidas
        </h3>
        <Dialog>
          <DialogTrigger asChild>
            <button className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors">
              <InfoIcon className="h-3.5 w-3.5" /> Como medir
            </button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="font-display text-xl">Como medir</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 text-sm text-muted-foreground">
              <p>As medidas abaixo são da peça esticada sobre uma superfície plana. Compare com uma peça similar que você já use e goste do caimento.</p>
              <ul className="space-y-3">
                <li className="flex gap-3">
                  <span className="font-medium text-foreground w-20 shrink-0">Busto</span>
                  <span>Meça de ponta a ponta na altura do busto e multiplique por dois.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-medium text-foreground w-20 shrink-0">Cintura</span>
                  <span>Meça na altura mais estreita do torso, geralmente acima do umbigo.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-medium text-foreground w-20 shrink-0">Quadril</span>
                  <span>Meça na altura mais larga do quadril e multiplique por dois.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-medium text-foreground w-20 shrink-0">Comprimento</span>
                  <span>Do ombro até a barra (vestidos/camisas) ou da cintura até a barra (calças/saias).</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-medium text-foreground w-20 shrink-0">Ombro</span>
                  <span>Costura a costura na parte de cima das costas.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-medium text-foreground w-20 shrink-0">Manga</span>
                  <span>Da costura do ombro até o punho.</span>
                </li>
              </ul>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
        {entries.map(([key, value]) => (
          <div key={key} className="rounded-xl bg-secondary/50 p-3 text-center">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">{labels[key as keyof Measurements]}</div>
            <div className="mt-1 font-display text-lg text-foreground">{value} <span className="text-sm font-normal text-muted-foreground">cm</span></div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Detail({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-xl bg-card border border-border p-4">
      <dt className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
        {icon} {label}
      </dt>
      <dd className="mt-1 font-medium">{value}</dd>
    </div>
  );
}
