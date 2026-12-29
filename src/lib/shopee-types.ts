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
): number {
  const salesScore = Math.min(35, (Math.log10(Math.max(sales, 0) + 1) / 5) * 35);
  const estCommission = Math.max(0, price * commissionRate);
  const commissionScore = Math.min(25, Math.log10(1 + estCommission) * 18);
  const ratingScore = Math.min(10, Math.max(0, ratingStar - 4.5) * 20);
  const priceScore = price >= 20 && price <= 80 ? 15 : price > 80 && price <= 120 ? 10 : price > 120 ? 6 : 8;
  const velocityScore = Math.min(15, Math.log10(1 + Math.max(0, velocityPerDay)) * 8);
  const bonus = Math.min(10, Math.max(0, conversionBonus));
  return Number((salesScore + commissionScore + ratingScore + priceScore + velocityScore + bonus).toFixed(2));
}

export interface SelectableCandidate {
  itemId: string;
  shopId: string;
  category: string;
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
  const tryPick = (p: T, type: "score" | "trending", respectShopLimit: boolean) => {
    if (picked.has(p.itemId) || selected.length >= dailyTotal) return false;
    if (respectShopLimit && (shopCount.get(p.shopId) ?? 0) >= maxPerShop) return false;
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