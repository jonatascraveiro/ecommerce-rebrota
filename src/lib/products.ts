export type Measurements = {
  busto?: number; // cm
  cintura?: number; // cm
  quadril?: number; // cm
  comprimento?: number; // cm
  largura?: number; // cm
  ombro?: number; // cm
  manga?: number; // cm
};

export type Product = {
  id: string;
  name: string;
  price: number;
  category: string;
  size: string;
  condition: "Novo com etiqueta" | "Seminovo" | "Bem cuidado";
  color: string;
  tone: string; // css color for placeholder (fallback quando não há imagem)
  description: string;
  imageUrl?: string; // data URL ou http(s) — opcional
  stock: number; // unidades disponíveis
  measurements?: Measurements;
};

export const conditions = ["Novo com etiqueta", "Seminovo", "Bem cuidado"] as const;

export const initialCategories = ["Vestidos", "Camisas", "Casacos", "Calças", "Acessórios"];
export const initialSizes = ["PP", "P", "M", "G", "GG", "Único"];

export const initialProducts: Product[] = [
  { id: "1", name: "Vestido Floral Vintage", price: 89, category: "Vestidos", size: "M", condition: "Seminovo", color: "Bordô", tone: "#7a2e2e", description: "Estampa floral em fundo bordô, mangas bufantes.", stock: 1, measurements: { busto: 92, cintura: 76, quadril: 100, comprimento: 102 } },
  { id: "2", name: "Jaqueta Jeans Anos 90", price: 129, category: "Casacos", size: "G", condition: "Bem cuidado", color: "Azul", tone: "#3a5a7a", description: "Jeans lavado, corte oversized, autêntica dos anos 90.", stock: 1, measurements: { busto: 110, comprimento: 64, ombro: 46, manga: 60 } },
  { id: "3", name: "Suéter de Tricô Cru", price: 74, category: "Casacos", size: "P", condition: "Seminovo", color: "Bege", tone: "#c9b28a", description: "Tricô grosso, gola redonda, super confortável.", stock: 1, measurements: { busto: 86, comprimento: 58, manga: 58 } },
  { id: "4", name: "Camisa de Linho Areia", price: 69, category: "Camisas", size: "M", condition: "Novo com etiqueta", color: "Areia", tone: "#d6c19a", description: "Linho puro, caimento leve, perfeita para o verão.", stock: 1, measurements: { busto: 98, comprimento: 68, ombro: 42, manga: 60 } },
  { id: "5", name: "Calça Alfaiataria Verde", price: 98, category: "Calças", size: "P", condition: "Seminovo", color: "Verde", tone: "#3f5a3a", description: "Cintura alta, corte reto, tecido encorpado.", stock: 1, measurements: { cintura: 68, quadril: 96, comprimento: 98 } },
  { id: "6", name: "Vestido Midi Preto", price: 110, category: "Vestidos", size: "P", condition: "Bem cuidado", color: "Preto", tone: "#1f1f22", description: "Corte midi, alcinha fina, elegante para qualquer ocasião.", stock: 1, measurements: { busto: 84, cintura: 70, quadril: 94, comprimento: 110 } },
  { id: "7", name: "Bolsa de Couro Caramelo", price: 145, category: "Acessórios", size: "Único", condition: "Bem cuidado", color: "Caramelo", tone: "#8b5a2b", description: "Couro legítimo, alça de ombro ajustável, patinada com charme.", stock: 1, measurements: { comprimento: 28, largura: 32 } },
  { id: "8", name: "Camisa Xadrez Terroso", price: 62, category: "Camisas", size: "G", condition: "Seminovo", color: "Marrom", tone: "#6b4a2b", description: "Flanela quentinha, xadrez em tons terrosos.", stock: 1, measurements: { busto: 108, comprimento: 74, ombro: 46, manga: 62 } },
  { id: "9", name: "Lenço de Seda Estampado", price: 35, category: "Acessórios", size: "Único", condition: "Novo com etiqueta", color: "Mostarda", tone: "#c9962b", description: "Seda leve, estampa geométrica, versátil.", stock: 2, measurements: { comprimento: 90, largura: 90 } },
  { id: "10", name: "Blazer Xadrez Príncipe de Gales", price: 158, category: "Casacos", size: "M", condition: "Seminovo", color: "Cinza", tone: "#5a5a5a", description: "Alfaiataria clássica, forrado, atemporal.", stock: 1, measurements: { busto: 96, comprimento: 70, ombro: 42, manga: 60 } },
  { id: "11", name: "Saia Midi Plissada", price: 79, category: "Vestidos", size: "M", condition: "Seminovo", color: "Verde", tone: "#4a6b3a", description: "Plissado permanente, cintura elástica, movimento lindo.", stock: 1, measurements: { cintura: 74, quadril: 104, comprimento: 78 } },
  { id: "12", name: "Calça Jeans Reta Vintage", price: 89, category: "Calças", size: "M", condition: "Bem cuidado", color: "Azul escuro", tone: "#2a3a5a", description: "Denim rígido, cintura média, corte reto clássico.", stock: 1, measurements: { cintura: 76, quadril: 100, comprimento: 104 } },
];
