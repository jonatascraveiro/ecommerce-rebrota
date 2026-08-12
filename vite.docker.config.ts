// Config de build usada apenas pela imagem Docker (VPS self-hosted).
// Troca o preset padrão do nitro (cloudflare-module, usado pelo Lovable) para
// node-server, já que aqui não tem Cloudflare Workers.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
  },
  nitro: {
    preset: "node-server",
    // node-server (ao contrário do preset cloudflare padrão) faz code-splitting
    // do bundle do server, e o par de chunks gerado pelo rolldown-vite fica
    // com um ciclo de import que quebra em runtime (__exportAll is not a
    // function). Bundle único evita o ciclo.
    // @ts-expect-error — repassado direto pro nitro; o tipo do wrapper só documenta um subconjunto
    inlineDynamicImports: true,
  },
});
