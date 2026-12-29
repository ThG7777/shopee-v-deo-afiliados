import {
  CATEGORY_SLUGS,
  MUSIC_TRACKS,
  TIME_SLOTS,
  VIDEO_TEMPLATES,
  computeProductScore,
  demonstrabilityScore,
  keywordsForCategory,
  seasonalKeywordsFor,
  type ScoreSignals,
  type MusicTrackId,
  type TimeSlotId,
  type VideoTemplateId,
} from "./shopee-types";

const SHOPEE_GRAPHQL_URL = "https://open-api.affiliate.shopee.com.br/graphql";

async function sha256Hex(message: string): Promise<string> {
  const bytes = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function shopeeGraphQL<T>(query: string): Promise<T> {
  const appId = process.env["SHOPEE_APP_ID"]?.trim();
  const appSecret = process.env["SHOPEE_APP_SECRET"]?.trim();
  if (!appId || !appSecret) {
    throw new Error("Credenciais SHOPEE_APP_ID ou SHOPEE_APP_SECRET não configuradas.");
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const payload = JSON.stringify({ query });
  const signature = await sha256Hex(`${appId}${timestamp}${payload}${appSecret}`);

  const response = await fetch(SHOPEE_GRAPHQL_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `SHA256 Credential=${appId}, Timestamp=${timestamp}, Signature=${signature}`,
    },
    body: payload,
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(`Shopee API respondeu HTTP ${response.status}: ${text.slice(0, 200)}`);
  }

  const json = (await response.json()) as { data?: T; errors?: Array<{ message?: string }> };
  if (json.errors && json.errors.length > 0) {
    const msg = json.errors.map((e) => e.message ?? "Erro GraphQL").join("; ");
    throw new Error(`Erro na API da Shopee: ${msg}`);
  }
  if (!json.data) {
    throw new Error("Resposta vazia da API de Afiliados da Shopee.");
  }
  return json.data;
}

export interface ShopeeProductNode {
  itemId: string;
  shopId: string;
  productName: string;
  priceMin: number;
  priceMax: number;
  commissionRate: number;
  commission: number;
  sales: number;
  ratingStar: number;
  imageUrl: string;
  productLink: string;
  offerLink: string;
  category: string;
}

function productOfferQuery(keyword: string, limit: number, page = 1): string {
  return `
query ProductOfferV2 {
  productOfferV2(keyword: ${JSON.stringify(keyword)}, sortType: 2, page: ${page}, limit: ${limit}) {
    nodes {
      itemId
      shopId
      productName
      priceMin
      priceMax
      commissionRate
      commission
      sales
      ratingStar
      imageUrl
      productLink
      offerLink
    }
  }
}
`;
}

export async function fetchShopeeCategoryProducts(category: string, limit = 20, date = new Date()): Promise<ShopeeProductNode[]> {
  const keywords = keywordsForCategory(category, date);
  const byId = new Map<string, ShopeeProductNode>();
  let lastError: unknown;
  let successes = 0;
  // Termos em sequência dentro da categoria (categorias já rodam em paralelo):
  // paralelismo moderado para não estourar o limite da API.
  for (const keyword of keywords) {
    for (const page of [1, 2]) {
      let nodes: Array<Record<string, unknown>>;
      try {
        const data = await shopeeGraphQL<{
          productOfferV2?: { nodes?: Array<Record<string, unknown>> };
        }>(productOfferQuery(keyword, limit, page));
        nodes = data.productOfferV2?.nodes ?? [];
        successes++;
      } catch (error) {
        // Shopee returns 10000 for some keywords; skip that term/page.
        // Do not mask auth/network errors.
        if (!(error instanceof Error) || !error.message.includes("[10000]")) throw error;
        lastError = error;
        break;
      }
      for (const n of nodes) {
        const priceMin = Number(n["priceMin"] ?? 0);
        const priceMax = Number(n["priceMax"] ?? priceMin);
        const commissionRate = Number(n["commissionRate"] ?? 0);
        const product: ShopeeProductNode = {
          itemId: String(n["itemId"] ?? ""),
          shopId: String(n["shopId"] ?? ""),
          productName: String(n["productName"] ?? "").trim(),
          priceMin,
          priceMax,
          commissionRate,
          commission: Number(n["commission"] ?? priceMin * commissionRate),
          sales: Number(n["sales"] ?? 0),
          ratingStar: Number(n["ratingStar"] ?? 0),
          imageUrl: String(n["imageUrl"] ?? ""),
          productLink: String(n["productLink"] ?? ""),
          offerLink: String(n["offerLink"] ?? ""),
          category,
        };
        if (product.itemId && product.productName && product.priceMin > 0 && !byId.has(product.itemId)) {
          byId.set(product.itemId, product);
        }
      }
      if (nodes.length < limit) break;
    }
  }
  if (successes === 0 && lastError) throw lastError;
  return [...byId.values()];
}

function shortLinkMutation(originUrl: string, subIds: string[]): string {
  const trackingIds = subIds.map((id) => id.replace(/-/g, ""));
  return `
mutation GenerateShortLink {
  generateShortLink(input: { originUrl: ${JSON.stringify(originUrl)}, subIds: ${JSON.stringify(trackingIds)} }) {
    shortLink
  }
}
`;
}

export async function createAffiliateShortLink(
  originUrl: string,
  subIds: [string, string, string, string],
): Promise<string> {
  try {
    const data = await shopeeGraphQL<{ generateShortLink?: { shortLink?: string } }>(
      shortLinkMutation(originUrl, subIds),
    );
    return data.generateShortLink?.shortLink || originUrl;
  } catch {
    return originUrl;
  }
}

export interface ShopeeConversionNode {
  conversionId: string;
  purchaseTime: number;
  conversionStatus: string;
  orderAmount: number;
  netCommission: number;
  subIds: string[];
  itemId: string;
  productName: string;
}

function conversionReportQuery(startSec: number, nowSec: number): string {
  return `
query ConversionReport {
  conversionReport(purchaseTimeStart: ${startSec}, purchaseTimeEnd: ${nowSec}, limit: 100) {
    nodes {
      conversionId
      purchaseTime
      conversionStatus
      netCommission
      totalCommission
      utmContent
      orders {
        orderId
        orderStatus
        items {
          itemId
          itemName
          actualAmount
        }
      }
    }
  }
}
`;
}

export async function fetchShopeeConversions(daysBack = 30): Promise<ShopeeConversionNode[]> {
  const nowSec = Math.floor(Date.now() / 1000);
  const startSec = nowSec - daysBack * 86400;

  const data = await shopeeGraphQL<{
    conversionReport?: {
      nodes?: Array<Record<string, unknown>>;
    };
  }>(conversionReportQuery(startSec, nowSec));

  const nodes = data.conversionReport?.nodes ?? [];
  return nodes.map((n) => {
    const utmContent = String(n["utmContent"] ?? "");
    const subIds = utmContent.split("-").filter(Boolean);
    const template = VIDEO_TEMPLATES.find((t) => t.id.replace(/-/g, "") === subIds[1]);
    if (template) subIds[1] = template.id;
    const orders = Array.isArray(n["orders"]) ? (n["orders"] as Array<Record<string, unknown>>) : [];
    const firstOrder = orders[0];
    const items = firstOrder && Array.isArray(firstOrder["items"])
      ? (firstOrder["items"] as Array<Record<string, unknown>>)
      : [];
    const firstItem = items[0];
    const orderAmount = items.reduce((sum, item) => sum + Number(item["actualAmount"] ?? 0), 0);

    return {
      conversionId: String(n["conversionId"] ?? ""),
      purchaseTime: Number(n["purchaseTime"] ?? nowSec),
      conversionStatus: String(n["conversionStatus"] ?? "PENDING"),
      orderAmount,
      netCommission: Number(n["netCommission"] ?? n["totalCommission"] ?? 0),
      subIds,
      itemId: String(firstItem?.["itemId"] ?? subIds[3] ?? ""),
      productName: String(firstItem?.["itemName"] ?? "Produto Shopee"),
    };
  }).filter((c) => c.conversionId.length > 0);
}

export function buildBenefitsAndCopy(product: ShopeeProductNode, isTrending: boolean) {
  const shortTitle = product.productName.length > 52
    ? `${product.productName.slice(0, 49).trim()}...`
    : product.productName;
  const priceText = `R$ ${product.priceMin.toFixed(2).replace(".", ",")}`;
  const benefits = [
    `Nota ${product.ratingStar.toFixed(1)}★ com +${product.sales.toLocaleString("pt-BR")} vendas`,
    isTrending ? "Em alta na Shopee hoje" : `Achado em ${product.category}`,
    `Sai por apenas ${priceText}`,
  ];

  const caption = isTrending
    ? `Esse achado de ${product.category} está bombando hoje! ${shortTitle} por ${priceText}. Link do produto marcado aqui no vídeo!`
    : `Achadinho aprovado com nota ${product.ratingStar.toFixed(1)}★: ${shortTitle} por ${priceText}. Confira o produto vinculado abaixo!`;

  const slug = CATEGORY_SLUGS[product.category] ?? "achados";
  const hashtags = `#achadinhosshopee #shopeevideo #${slug} #promocaoshopee #achadosdodia #ofertashopee`;

  return { benefits, caption, hashtags };
}

export function assignSlotAndTemplate(index: number): {
  video_template: VideoTemplateId;
  music_track: MusicTrackId;
  suggested_slot: TimeSlotId;
  suggested_time: string;
} {
  const template = VIDEO_TEMPLATES[index % VIDEO_TEMPLATES.length] ?? VIDEO_TEMPLATES[0];
  const track = MUSIC_TRACKS[index % MUSIC_TRACKS.length] ?? MUSIC_TRACKS[0];
  const slot = TIME_SLOTS[index % TIME_SLOTS.length] ?? TIME_SLOTS[0];
  const slotOccurrence = Math.floor(index / TIME_SLOTS.length);
  const suggested_time = slot.times[slotOccurrence % slot.times.length] ?? slot.times[0];

  return {
    video_template: template.id,
    music_track: track.id,
    suggested_slot: slot.id,
    suggested_time,
  };
}

export function scoreCandidate(
  product: ShopeeProductNode,
  velocityPerDay = 0,
  conversionBonus = 0,
  saturationPenalty = 0,
  date = new Date(),
): number {
  const seasonal = seasonalKeywordsFor(product.category, date);
  const name = product.productName.toLowerCase();
  const seasonalBoost = seasonal.some((k) => k.split(" ").some((w) => w.length > 4 && name.includes(w))) ? 8 : 0;
  const signals: ScoreSignals = {
    saturationPenalty,
    demonstrability: demonstrabilityScore(product.productName, product.category),
    seasonalBoost,
  };
  return computeProductScore(product.priceMin, product.commissionRate, product.sales, product.ratingStar, velocityPerDay, conversionBonus, signals);
}