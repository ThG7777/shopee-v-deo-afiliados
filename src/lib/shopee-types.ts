export const DEFAULT_CATEGORY_MIX: Record<string, number> = {
  "Casa/Decoração": 5,
  "Eletrodomésticos": 3,
  "Beleza": 3,
  "Moda Feminina": 3,
  "Pet": 2,
  "Auto/Moto": 2,
  "Saúde": 2,
};

export const CATEGORY_KEYWORDS: Record<string, string[]> = {
  "Casa/Decoração": ["organizador cozinha", "luminaria led casa", "decoracao casa", "ventilador portatil", "organizador gaveta", "tapete cozinha", "caixa organizadora", "umidificador ambiente"],
  "Eletrodomésticos": ["mini processador", "air fryer acessorio", "cafeteira portatil", "ventilador mesa", "liquidificador portatil", "aspirador robo", "sanduicheira eletrica", "chaleira eletrica"],
  "Beleza": ["skincare serum", "escova secadora", "maquiagem kit", "protetor solar facial", "oleo corporal", "mascara capilar", "depilador eletrico", "perfume feminino"],
  "Moda Feminina": ["vestido feminino", "bolsa feminina", "conjunto feminino", "biquini feminino", "sandalia feminina", "oculos sol feminino", "mochila feminina", "pijama feminino"],
  "Pet": ["brinquedo cachorro", "fonte agua gato", "cama pet", "tapete higienico cachorro", "comedouro pet", "coleira cachorro", "arranhador gato", "shampoo pet"],
  "Auto/Moto": ["suporte celular carro", "aspirador portatil carro", "led automotivo", "capa banco carro", "carregador veicular", "organizador porta malas", "capacete moto", "luva moto"],
  "Saúde": ["massageador portatil", "garrafa termica", "postura corretor", "protetor solar corporal", "repelente eletrico", "termometro digital", "joelheira compressao", "escova eletrica dental"],
};

export const CATEGORY_SLUGS: Record<string, string> = {
  "Casa/Decoração": "casa",
  "Eletrodomésticos": "eletro",
  "Beleza": "beleza",
  "Moda Feminina": "moda",
  "Pet": "pet",
  "Auto/Moto": "auto",
  "Saúde": "saude",
};

export const VIDEO_TEMPLATES = [
  { id: "zoom-dinamico", label: "Zoom Dinâmico", description: "Zoom suave alternado com selo de preço pulsante" },
  { id: "split-oferta", label: "Split Oferta", description: "Faixa inferior de oferta com cortes rápidos" },
  { id: "cards-beneficios", label: "Cards Benefícios", description: "Cartões animados com benefícios e nota" },
  { id: "flash-achado", label: "Flash Achado", description: "Estilo achadinho viral com destaque de economia" },
] as const;

export type VideoTemplateId = (typeof VIDEO_TEMPLATES)[number]["id"];

export const MUSIC_TRACKS = [
  { id: "upbeat-pop", label: "Pop Animado", bpm: 122 },
  { id: "lofi-suave", label: "Lo-Fi Suave", bpm: 88 },
  { id: "batida-viral", label: "Batida Viral", bpm: 128 },
  { id: "acustico-leve", label: "Acústico Leve", bpm: 104 },
] as const;

export type MusicTrackId = (typeof MUSIC_TRACKS)[number]["id"];

export const TIME_SLOTS = [
  { id: "manha", label: "Manhã", times: ["08:00", "08:40", "09:20", "10:00", "10:40", "11:15"] },
  { id: "almoco", label: "Almoço", times: ["12:00", "12:30", "13:00", "13:30", "14:00", "14:40", "15:20"] },
  { id: "noite", label: "Noite", times: ["18:30", "19:00", "19:30", "20:00", "20:30", "21:00", "21:30"] },
] as const;

export type TimeSlotId = (typeof TIME_SLOTS)[number]["id"];

export interface SelectionRulesDTO {
  daily_total: number;
  score_count: number;
  trending_count: number;
  min_price: number;
  max_price: number;
  min_rating: number;
  cooldown_days: number;
  category_mix: Record<string, number>;
}

export interface QueueItemDTO {
  id: string;
  queue_date: string;
  item_id: string;
  shop_id: string;
  product_name: string;
  category: string;
  selection_type: "score" | "trending";
  score_value: number;
  sales_velocity: number;
  price: number;
  commission_rate: number;
  estimated_commission: number;
  sales: number;
  rating_star: number;
  images: string[];
  benefits: string[];
  caption: string;
  hashtags: string;
  affiliate_link: string;
  product_link: string;
  sub_id_1: string;
  sub_id_2: string;
  sub_id_3: string;
  sub_id_4: string;
  video_template: VideoTemplateId;
  music_track: MusicTrackId;
  suggested_slot: TimeSlotId;
  suggested_time: string;
  ai_content_marked: boolean;
  status: "pendente" | "aprovado" | "postado" | "descartado";
  posted_at: string | null;
}


// Sazonalidade Brasil: termos somados aos de categoria conforme o mês.
// Dez-jan é verão + volta às aulas + organização de ano novo; o mapa cobre
// o ano todo de forma simples para a busca acompanhar a época sozinha.
export const SEASONAL_KEYWORDS_BY_MONTH: Record<number, Record<string, string[]>> = {
  1: { "Casa/Decoração": ["ventilador portatil recarregavel", "organizador ano novo", "caixa organizadora grande"], "Eletrodomésticos": ["ventilador coluna", "climatizador portatil"], "Beleza": ["protetor solar facial", "pos sol corporal"], "Moda Feminina": ["biquini feminino", "saida praia", "mochila escolar feminina"], "Saúde": ["garrafa termica grande", "repelente eletrico"], "Pet": ["tapete gelado pet", "fonte agua gato"], "Auto/Moto": ["protetor solar parabrisa carro"] },
  2: { "Casa/Decoração": ["organizador material escolar", "luminaria estudo"], "Moda Feminina": ["mochila escolar feminina", "estojo escolar"], "Beleza": ["protetor solar facial"], "Saúde": ["garrafa termica"] },
  3: { "Casa/Decoração": ["organizador armario", "umidificador ambiente"], "Beleza": ["skincare serum", "mascara capilar"], "Saúde": ["massageador portatil"] },
  4: { "Casa/Decoração": ["organizador cozinha", "tapete cozinha"], "Beleza": ["oleo corporal", "perfume feminino"], "Moda Feminina": ["conjunto feminino outono"] },
  5: { "Beleza": ["kit presente mae", "perfume feminino", "skincare kit"], "Casa/Decoração": ["decoracao casa aconchegante"], "Moda Feminina": ["bolsa feminina presente"] },
  6: { "Casa/Decoração": ["aquecedor portatil", "cobertor manta"], "Moda Feminina": ["conjunto moletom feminino", "pijama feminino inverno"], "Beleza": ["hidratante corporal inverno"], "Saúde": ["bolsa agua quente"] },
  7: { "Casa/Decoração": ["aquecedor portatil", "umidificador ambiente"], "Moda Feminina": ["pijama feminino inverno", "meia termica"], "Pet": ["cama pet quente", "roupinha cachorro inverno"] },
  8: { "Auto/Moto": ["acessorio carro presente", "suporte celular carro"], "Beleza": ["perfume masculino presente"], "Casa/Decoração": ["organizador ferramentas"] },
  9: { "Casa/Decoração": ["organizador limpeza casa", "aspirador portatil"], "Beleza": ["protetor solar facial", "skincare serum"], "Saúde": ["garrafa termica academia"] },
  10: { "Casa/Decoração": ["decoracao halloween", "luminaria led casa"], "Pet": ["brinquedo cachorro interativo"], "Beleza": ["maquiagem kit festa"] },
  11: { "Eletrodomésticos": ["air fryer acessorio", "ventilador mesa"], "Casa/Decoração": ["arvore natal decoracao", "pisca pisca led"], "Beleza": ["kit maquiagem presente"], "Moda Feminina": ["vestido festa feminino"] },
  12: { "Casa/Decoração": ["ventilador portatil recarregavel", "piscina inflavel", "organizador ano novo"], "Eletrodomésticos": ["ventilador coluna", "climatizador portatil", "liquidificador portatil"], "Beleza": ["protetor solar facial", "kit presente natal"], "Moda Feminina": ["biquini feminino", "saida praia", "vestido festa feminino"], "Saúde": ["garrafa termica grande", "repelente eletrico"], "Pet": ["tapete gelado pet", "brinquedo cachorro"], "Auto/Moto": ["protetor solar parabrisa carro", "suporte celular carro"] },
};

export function seasonalKeywordsFor(category: string, date = new Date()): string[] {
  const month = date.getMonth() + 1;
  return SEASONAL_KEYWORDS_BY_MONTH[month]?.[category] ?? [];
}

export function keywordsForCategory(category: string, date = new Date()): string[] {
  const base = CATEGORY_KEYWORDS[category] ?? [category];
  return [...new Set([...seasonalKeywordsFor(category, date), ...base])];
}

const STOPWORDS = new Set(["de","da","do","das","dos","e","com","para","pra","em","no","na","a","o","as","os","um","uma","kit","novo","nova","original","promocao","oferta"]);

export function titleTokens(name: string): Set<string> {
  return new Set(
    name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9 ]/g, " ").split(/\s+/)
      .filter((t) => t.length > 2 && !STOPWORDS.has(t)),
  );
}

export function titleSimilarity(a: string, b: string): number {
  const ta = titleTokens(a); const tb = titleTokens(b);
  if (!ta.size || !tb.size) return 0;
  let inter = 0;
  for (const t of ta) if (tb.has(t)) inter++;
  return inter / Math.min(ta.size, tb.size);
}

// Concorrência saturada: mesmo item genérico em muitas lojas / título repetido.
export function saturationPenaltyFor<T extends { itemId: string; shopId: string; productName: string }>(
  candidate: T, pool: T[],
): number {
  const similarShops = new Set<string>();
  let similar = 0;
  for (const other of pool) {
    if (other.itemId === candidate.itemId) continue;
    if (titleSimilarity(candidate.productName, other.productName) >= 0.6) {
      similar++;
      similarShops.add(other.shopId);
    }
  }
  if (similar === 0) return 0;
  return Math.min(22, similar * 2 + Math.max(0, similarShops.size - 1) * 3);
}

const HANDS_ON = ["organizador","limpeza","esfregao","mop","aspirador","processador","sanduicheira","liquidificador","cafeteira","chaleira","fatiador","descascador","suporte","fonte agua","comedouro","arranhador","brinquedo","coleira","escova","depilador","massageador","serum","oleo","hidratante","protetor solar","repelente","ventilador","umidificador","luminaria","tapete","caixa organizadora","garrafa","mochila","bolsa","capacete","fone","carregador"];
const NEEDS_FACE = ["vestido","biquini","conjunto feminino","pijama","sandalia","oculos","maquiagem","batom","base facial","perfume","saida praia","moletom","roupa","blusa","calca","saia"];

export function demonstrabilityScore(productName: string, category = ""): number {
  const name = productName.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  let score = 0;
  if (HANDS_ON.some((k) => name.includes(k))) score += 12;
  if (NEEDS_FACE.some((k) => name.includes(k))) score -= 15;
  if (["Casa/Decoração","Eletrodomésticos","Pet"].includes(category)) score += 4;
  if (category === "Moda Feminina") score -= 6;
  return Math.max(-18, Math.min(14, score));
}

export interface ScoreSignals {
  saturationPenalty?: number;
  demonstrability?: number;
  seasonalBoost?: number;
}

export function isBaitPrice(priceMin: number, priceMax: number): boolean {
  // Variação barata de anúncio: preço anunciado no vídeo não representa o produto.
  return priceMin > 0 && priceMax > priceMin * 3;
}

export function computeProductScore(
  price: number,
  commissionRate: number,
  sales: number,
  ratingStar: number,
  velocityPerDay = 0,
  conversionBonus = 0,
  signals: ScoreSignals = {},
): number {
  // Venda rápida primeiro: tendência/velocidade e preço que converte pesam
  // mais que volume histórico parado; saturação derruba, demonstração sem
  // rosto e época do ano levantam.
  const salesScore = Math.min(22, (Math.log10(Math.max(sales, 0) + 1) / 5) * 22);
  const estCommission = Math.max(0, price * commissionRate);
  const commissionScore = Math.min(20, Math.log10(1 + estCommission) * 15);
  const ratingScore = Math.min(10, Math.max(0, ratingStar - 4.5) * 20);
  const priceScore = price >= 20 && price <= 60 ? 16 : price > 60 && price <= 100 ? 12 : price > 100 && price <= 150 ? 7 : price > 150 ? 3 : 8;
  const velocityScore = Math.min(24, Math.log10(1 + Math.max(0, velocityPerDay)) * 12);
  const bonus = Math.min(10, Math.max(0, conversionBonus));
  const saturation = Math.min(22, Math.max(0, signals.saturationPenalty ?? 0));
  const demo = Math.max(-18, Math.min(14, signals.demonstrability ?? 0));
  const seasonal = Math.min(8, Math.max(0, signals.seasonalBoost ?? 0));
  return Number((salesScore + commissionScore + ratingScore + priceScore + velocityScore + bonus + demo + seasonal - saturation).toFixed(2));
}

export interface SelectableCandidate {
  itemId: string;
  shopId: string;
  category: string;
  productName?: string;
  score: number;
  velocityPerDay: number;
  newSales: number;
}

export function selectDailyCandidates<T extends SelectableCandidate>(
  eligible: T[],
  categories: Array<[string, number]>,
  dailyTotal: number,
  trendingCount: number,
  maxPerShop = 2,
): Array<{ product: T; selection_type: "score" | "trending" }> {
  const selected: Array<{ product: T; selection_type: "score" | "trending" }> = [];
  const picked = new Set<string>();
  const shopCount = new Map<string, number>();
  const categoryCount = new Map<string, number>();
  // Diversidade: nenhuma categoria domina a fila (sem fila de vestido/máscara).
  const maxPerCategory = Math.max(2, Math.ceil(dailyTotal / 3));
  const tryPick = (p: T, type: "score" | "trending", respectShopLimit: boolean) => {
    if (picked.has(p.itemId) || selected.length >= dailyTotal) return false;
    if ((shopCount.get(p.shopId) ?? 0) >= maxPerShop) return false;
    if (respectShopLimit && (categoryCount.get(p.category) ?? 0) >= maxPerCategory) return false;
    if (respectShopLimit && p.productName && selected.some((s) => s.product.productName && titleSimilarity(p.productName!, s.product.productName) >= 0.7)) return false;
    categoryCount.set(p.category, (categoryCount.get(p.category) ?? 0) + 1);
    picked.add(p.itemId);
    shopCount.set(p.shopId, (shopCount.get(p.shopId) ?? 0) + 1);
    selected.push({ product: p, selection_type: type });
    return true;
  };
  const trending = eligible
    .filter((p) => p.newSales >= 10 && p.velocityPerDay >= 5)
    .sort((a, b) => b.velocityPerDay - a.velocityPerDay || b.score - a.score);
  for (const p of trending) {
    if (selected.length >= trendingCount) break;
    tryPick(p, "trending", true);
  }
  const byScore = (list: T[]) => [...list].sort((a, b) => b.score - a.score);
  for (const respect of [true, false]) {
    for (const [category, quota] of categories) {
      let taken = selected.filter((s) => s.product.category === category).length;
      for (const p of byScore(eligible.filter((e) => e.category === category))) {
        if (taken >= quota || selected.length >= dailyTotal) break;
        if (tryPick(p, "score", respect)) taken++;
      }
    }
    for (const p of byScore(eligible)) {
      if (selected.length >= dailyTotal) break;
      tryPick(p, "score", respect);
    }
    if (selected.length >= dailyTotal) break;
  }
  return selected;
}

export function formatBRL(value: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}

export function getTemplateLabel(id: string): string {
  return VIDEO_TEMPLATES.find((t) => t.id === id)?.label ?? id;
}

export function getSlotLabel(id: string): string {
  return TIME_SLOTS.find((s) => s.id === id)?.label ?? id;
}