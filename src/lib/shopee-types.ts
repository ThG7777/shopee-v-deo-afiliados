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
  "Casa/Decoração": ["organizador cozinha", "luminaria led casa", "decoracao casa"],
  "Eletrodomésticos": ["mini processador", "air fryer acessorio", "cafeteira portatil"],
  "Beleza": ["skincare serum", "escova secadora", "maquiagem kit"],
  "Moda Feminina": ["vestido feminino", "bolsa feminina", "conjunto feminino"],
  "Pet": ["brinquedo cachorro", "fonte agua gato", "cama pet"],
  "Auto/Moto": ["suporte celular carro", "aspirador portatil carro", "led automotivo"],
  "Saúde": ["massageador portatil", "garrafa termica", "postura corretor"],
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

export function computeProductScore(price: number, commissionRate: number, sales: number, ratingStar: number): number {
  const estRevenue = price * commissionRate;
  const salesFactor = Math.log10(Math.max(sales, 1) + 1);
  const ratingBonus = Math.max(0, ratingStar - 4.5) * 10;
  return Number((estRevenue * (1 + salesFactor) + ratingBonus).toFixed(2));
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