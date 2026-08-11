import { createFileRoute, Link } from "@tanstack/react-router";
import { Leaf, ShoppingBag, Trash2, MessageCircle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useOrders, type Order } from "@/lib/orders-store";
import { toast } from "sonner";

export const Route = createFileRoute("/pedidos")({
  head: () => ({
    meta: [
      { title: "Meus pedidos — Ateliê Rebrota" },
      { name: "description", content: "Histórico de pedidos feitos no Ateliê Rebrota." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PedidosPage,
});

const BRL = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const DATE = (t: number) => new Date(t).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });

function statusVariant(s: Order["status"]) {
  if (s === "confirmado") return "bg-accent text-accent-foreground";
  if (s === "cancelado") return "bg-destructive text-destructive-foreground";
  return "bg-secondary text-secondary-foreground";
}

function PedidosPage() {
  const { orders, deleteOrder, clearAll } = useOrders();

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 backdrop-blur-md bg-background/80 border-b border-border">
        <div className="mx-auto max-w-4xl px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <Leaf className="h-5 w-5 text-accent" />
            <span className="font-display text-xl">Ateliê Rebrota</span>
          </Link>
          <Button asChild variant="outline" className="rounded-full">
            <Link to="/"><ArrowLeft className="h-4 w-4 mr-2" />Voltar à vitrine</Link>
          </Button>
        </div>
      </header>

      <section className="mx-auto max-w-4xl px-6 py-12">
        <div className="flex items-end justify-between flex-wrap gap-4 mb-8">
          <div>
            <p className="text-sm text-accent font-medium uppercase tracking-wider">Histórico</p>
            <h1 className="font-display text-4xl md:text-5xl mt-2">Meus pedidos</h1>
            <p className="text-sm text-muted-foreground mt-2">
              {orders.length === 0 ? "Nenhum pedido registrado ainda." : `${orders.length} ${orders.length === 1 ? "pedido" : "pedidos"} no total.`}
            </p>
          </div>
          {orders.length > 0 && (
            <Button variant="ghost" className="text-muted-foreground" onClick={() => { if (confirm("Limpar todo o histórico?")) clearAll(); }}>
              Limpar histórico
            </Button>
          )}
        </div>

        {orders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-16 text-center text-muted-foreground">
            <ShoppingBag className="h-10 w-10 mx-auto mb-3 opacity-40" />
            Você ainda não fez nenhum pedido.<br />
            <Button asChild variant="link" className="mt-2"><Link to="/">Ver a vitrine</Link></Button>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((o) => (
              <article key={o.id} className="bg-card border border-border rounded-2xl p-6 shadow-[var(--shadow-card)]">
                <header className="flex items-start justify-between flex-wrap gap-3 pb-4 border-b border-border">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display text-lg">Pedido {o.id}</span>
                      <Badge className={`rounded-full border-0 ${statusVariant(o.status)}`}>{o.status}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{DATE(o.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">Total</p>
                    <p className="font-display text-2xl text-primary">{BRL(o.total)}</p>
                  </div>
                </header>

                <ul className="py-4 space-y-3">
                  {o.items.map((it) => (
                    <li key={it.productId} className="flex gap-3 items-center">
                      <div
                        className="w-12 h-16 rounded-lg flex-shrink-0 bg-secondary bg-cover bg-center"
                        style={it.imageUrl ? { backgroundImage: `url(${it.imageUrl})` } : undefined}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{it.name}</p>
                        <p className="text-xs text-muted-foreground">Tam. {it.size} · {it.qty}x {BRL(it.price)}</p>
                      </div>
                      <p className="text-sm font-medium">{BRL(it.price * it.qty)}</p>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap gap-2 pt-4 border-t border-border">
                  <Button
                    variant="outline"
                    className="rounded-full"
                    onClick={() => {
                      const lines = o.items.map((it) => `• ${it.name} (ID ${it.productId}) — ${it.qty}x ${BRL(it.price)}`).join("\n");
                      const msg = `Olá! Sobre meu pedido ${o.id} no Ateliê Rebrota:\n\n${lines}\n\nTotal: ${BRL(o.total)}`;
                      window.open(`https://wa.me/5567992984837?text=${encodeURIComponent(msg)}`, "_blank");
                    }}
                  >
                    <MessageCircle className="h-4 w-4 mr-2" /> Falar no WhatsApp
                  </Button>
                  <Button
                    variant="ghost"
                    className="rounded-full text-muted-foreground hover:text-destructive"
                    onClick={() => { deleteOrder(o.id); toast.success("Pedido removido do histórico."); }}
                  >
                    <Trash2 className="h-4 w-4 mr-2" /> Remover
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
