// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createAffiliateShortLink,
  fetchShopeeCategoryProducts,
  fetchShopeeConversions,
} from "../lib/shopee.server";

describe("Shopee inline GraphQL requests", () => {
  let requests: string[];

  beforeEach(() => {
    requests = [];
    vi.stubEnv("SHOPEE_APP_ID", "test-app");
    vi.stubEnv("SHOPEE_APP_SECRET", "test-secret");
    vi.stubGlobal("fetch", vi.fn(async (_url: unknown, init: RequestInit) => {
      const body = String(init.body);
      requests.push(body);
      const timestamp = /Timestamp=(\d+)/.exec(String(new Headers(init.headers).get("Authorization")))?.[1];
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`test-app${timestamp}${body}test-secret`));
      const signature = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
      expect(new Headers(init.headers).get("Authorization")).toContain(`Signature=${signature}`);
      return Response.json({ data: {
        productOfferV2: { nodes: [{ itemId: "123", shopId: "456", productName: "Produto real", priceMin: "45.90", sales: 100, ratingStar: "4.8" }] },
        generateShortLink: { shortLink: "https://s.shopee.com.br/test" },
        conversionReport: { nodes: [] },
      } });
    }));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  function query(): string {
    const body = requests[0];
    if (!body) throw new Error("No request sent");
    const payload = JSON.parse(body) as { query: string; variables?: unknown };
    expect(payload.variables).toBeUndefined();
    expect(payload.query).not.toContain("$");
    return payload.query;
  }

  it("fetches products with inline arguments and safely escapes a keyword", async () => {
    const category = 'Teste "produto"\\novo\nlinha';
    const products = await fetchShopeeCategoryProducts(category, 30);
    expect(query()).toContain(`keyword: ${JSON.stringify(category)}, sortType: 2, page: 1, limit: 30`);
    expect(products[0]).toMatchObject({ itemId: "123", priceMin: 45.9, category });
  });

  it("preserves all four sub-IDs when requesting a tracked link", async () => {
    const url = "https://shopee.com.br/product/456/123";
    const ids: [string, string, string, string] = ["casa", "zoom-dinamico", "manha", "123"];
    expect(await createAffiliateShortLink(url, ids)).toBe("https://s.shopee.com.br/test");
    expect(query()).toContain(`originUrl: ${JSON.stringify(url)}, subIds: ${JSON.stringify(["casa", "zoomdinamico", "manha", "123"])}`);
  });

  it("tries another term in the same category after Shopee error 10000", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(Response.json({ errors: [{ message: "error [10000]: System Error" }] }));
    const products = await fetchShopeeCategoryProducts("Casa/Decoração");
    expect(fetch).toHaveBeenCalledTimes(8);
    expect(requests.join(" ")).toContain("luminaria led casa");
    expect(products[0]?.category).toBe("Casa/Decoração");
  });

  it("does not retry or hide authentication failures", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response("Unauthorized", { status: 401 }));
    await expect(fetchShopeeCategoryProducts("Casa/Decoração")).rejects.toThrow("HTTP 401");
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("requests the last 30 days of conversions using inline timestamps", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-03T00:00:00Z"));
    const now = Math.floor(Date.now() / 1000);
    expect(await fetchShopeeConversions(30)).toEqual([]);
    expect(query()).toContain(`purchaseTimeStart: ${now - 30 * 86400}, purchaseTimeEnd: ${now}, limit: 100`);
  });

  it("maps Shopee-compatible tracking IDs back to the video template", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(Response.json({ data: { conversionReport: { nodes: [
      { conversionId: "order-1", utmContent: "casa-zoomdinamico-manha-123", orders: [] },
    ] } } }));
    const conversions = await fetchShopeeConversions();
    expect(conversions[0]?.subIds).toEqual(["casa", "zoom-dinamico", "manha", "123"]);
    expect(conversions[0]?.itemId).toBe("123");
  });
});
import { computeProductScore, isBaitPrice, selectDailyCandidates } from "../lib/shopee-types";

describe("seleção de produtos", () => {
  it("pontuação premia venda e faixa de preço, não só preço alto", () => {
    const baratoVende = computeProductScore(40, 0.1, 20000, 4.9);
    const caroParado = computeProductScore(150, 0.1, 50, 4.9);
    expect(baratoVende).toBeGreaterThan(caroParado);
    expect(computeProductScore(40, 0.1, 20000, 4.9, 100)).toBeGreaterThan(baratoVende);
  });

  it("anti-isca descarta variação muito mais cara que o preço mínimo", () => {
    expect(isBaitPrice(10, 90)).toBe(true);
    expect(isBaitPrice(40, 60)).toBe(false);
  });

  it("limita 2 por loja e não força trending parado", () => {
    const mk = (id: string, shop: string, score: number, vel = 0, novas = 0) => ({
      itemId: id, shopId: shop, category: "Casa/Decoração", score, velocityPerDay: vel, newSales: novas,
    });
    const pool = [mk("1", "a", 90), mk("2", "a", 89), mk("3", "a", 88), mk("4", "b", 80), mk("5", "c", 70, 20, 40)];
    const sel = selectDailyCandidates(pool, [["Casa/Decoração", 5]], 4, 1, 2);
    expect(sel.filter((x) => x.product.shopId === "a")).toHaveLength(2);
    expect(sel.find((x) => x.selection_type === "trending")?.product.itemId).toBe("5");
    const semAlta = selectDailyCandidates(pool.slice(0, 4), [["Casa/Decoração", 5]], 3, 2, 2);
    expect(semAlta.every((x) => x.selection_type === "score")).toBe(true);
  });
});
