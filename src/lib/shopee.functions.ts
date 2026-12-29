import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import {
  CATEGORY_SLUGS,
  DEFAULT_CATEGORY_MIX,
  isBaitPrice,
  saturationPenaltyFor,
  selectDailyCandidates,
  type QueueItemDTO,
  type SelectionRulesDTO,
} from "./shopee-types";
import {
  assignSlotAndTemplate,
  buildBenefitsAndCopy,
  createAffiliateShortLink,
  fetchShopeeCategoryProducts,
  fetchShopeeConversions,
  scoreCandidate,
  type ShopeeProductNode,
} from "./shopee.server";

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export const getSelectionRules = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<SelectionRulesDTO> => {
    const { data } = await context.supabase
      .from("selection_rules")
      .select("*")
      .eq("user_id", context.userId)
      .maybeSingle();

    if (!data) {
      return {
        daily_total: 20,
        score_count: 16,
        trending_count: 4,
        min_price: 30,
        max_price: 150,
        min_rating: 4.7,
        cooldown_days: 14,
        category_mix: { ...DEFAULT_CATEGORY_MIX },
      };
    }

    return {
      daily_total: data.daily_total,
      score_count: data.score_count,
      trending_count: data.trending_count,
      min_price: Number(data.min_price),
      max_price: Number(data.max_price),
      min_rating: Number(data.min_rating),
      cooldown_days: data.cooldown_days,
      category_mix: (data.category_mix as Record<string, number>) ?? { ...DEFAULT_CATEGORY_MIX },
    };
  });

const rulesSchema = z.object({
  daily_total: z.number().int().min(1).max(50),
  score_count: z.number().int().min(0).max(50),
  trending_count: z.number().int().min(0).max(50),
  min_price: z.number().min(1).max(10000),
  max_price: z.number().min(1).max(10000),
  min_rating: z.number().min(1).max(5),
  cooldown_days: z.number().int().min(1).max(90),
  category_mix: z.record(z.string(), z.number().int().min(0).max(50)),
});

export const saveSelectionRules = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => rulesSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("selection_rules").upsert(
      {
        user_id: context.userId,
        daily_total: data.daily_total,
        score_count: data.score_count,
        trending_count: data.trending_count,
        min_price: data.min_price,
        max_price: data.max_price,
        min_rating: data.min_rating,
        cooldown_days: data.cooldown_days,
        category_mix: data.category_mix,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" },
    );

    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const getDailyQueue = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { date?: string } | undefined) => ({
    date: input?.date || todayIsoDate(),
  }))
  .handler(async ({ data, context }): Promise<{ date: string; items: QueueItemDTO[] }> => {
    const { data: rows, error } = await context.supabase
      .from("daily_queue_items")
      .select("*")
      .eq("user_id", context.userId)
      .eq("queue_date", data.date)
      .order("suggested_time", { ascending: true });

    if (error) throw new Error(error.message);

    const items: QueueItemDTO[] = (rows ?? []).map((r) => ({
      id: r.id,
      queue_date: r.queue_date,
      item_id: r.item_id,
      shop_id: r.shop_id,
      product_name: r.product_name,
      category: r.category,
      selection_type: r.selection_type === "trending" ? "trending" : "score",
      score_value: Number(r.score_value),
      sales_velocity: Number(r.sales_velocity),
      price: Number(r.price),
      commission_rate: Number(r.commission_rate),
      estimated_commission: Number(r.estimated_commission),
      sales: r.sales,
      rating_star: Number(r.rating_star),
      images: Array.isArray(r.images) ? (r.images as string[]) : [],
      benefits: Array.isArray(r.benefits) ? (r.benefits as string[]) : [],
      caption: r.caption,
      hashtags: r.hashtags,
      affiliate_link: r.affiliate_link,
      product_link: r.product_link,
      sub_id_1: r.sub_id_1,
      sub_id_2: r.sub_id_2,
      sub_id_3: r.sub_id_3,
      sub_id_4: r.sub_id_4,
      video_template: r.video_template as QueueItemDTO["video_template"],
      music_track: r.music_track as QueueItemDTO["music_track"],
      suggested_slot: r.suggested_slot as QueueItemDTO["suggested_slot"],
      suggested_time: r.suggested_time,
      ai_content_marked: r.ai_content_marked,
      status: r.status as QueueItemDTO["status"],
      posted_at: r.posted_at,
    }));

    return { date: data.date, items };
  });

export const generateDailyQueue = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const today = todayIsoDate();
    const { data: ruleRow } = await context.supabase
      .from("selection_rules")
      .select("*")
      .eq("user_id", context.userId)
      .maybeSingle();

    const rules: SelectionRulesDTO = ruleRow
      ? {
          daily_total: ruleRow.daily_total,
          score_count: ruleRow.score_count,
          trending_count: ruleRow.trending_count,
          min_price: Number(ruleRow.min_price),
          max_price: Number(ruleRow.max_price),
          min_rating: Number(ruleRow.min_rating),
          cooldown_days: ruleRow.cooldown_days,
          category_mix: (ruleRow.category_mix as Record<string, number>) ?? { ...DEFAULT_CATEGORY_MIX },
        }
      : {
          daily_total: 20,
          score_count: 16,
          trending_count: 4,
          min_price: 30,
          max_price: 150,
          min_rating: 4.7,
          cooldown_days: 14,
          category_mix: { ...DEFAULT_CATEGORY_MIX },
        };

    const cooldownCutoff = new Date(Date.now() - rules.cooldown_days * 86400_000).toISOString().slice(0, 10);
    const { data: recentItems } = await context.supabase
      .from("daily_queue_items")
      .select("item_id")
      .eq("user_id", context.userId)
      .gte("queue_date", cooldownCutoff);

    const excludedIds = new Set((recentItems ?? []).map((r) => r.item_id));

    const { data: prevSnapshots } = await context.supabase
      .from("product_snapshots")
      .select("item_id, sales, snapshot_date")
      .eq("user_id", context.userId)
      .lt("snapshot_date", today)
      .order("snapshot_date", { ascending: false })
      .limit(3000);

    const prevSalesMap = new Map<string, { sales: number; date: string }>();
    for (const snap of prevSnapshots ?? []) {
      if (!prevSalesMap.has(snap.item_id)) {
        prevSalesMap.set(snap.item_id, { sales: snap.sales, date: snap.snapshot_date });
      }
    }

    // Bônus por categoria com conversão recente (sem migração: usa conversion_reports).
    const conversionBonusByCategory = new Map<string, number>();
    const since = new Date(Date.now() - 30 * 86400_000).toISOString();
    const { data: recentConversions } = await context.supabase
      .from("conversion_reports")
      .select("category")
      .eq("user_id", context.userId)
      .gte("purchase_time", since)
      .limit(500);
    for (const row of recentConversions ?? []) {
      conversionBonusByCategory.set(row.category, Math.min(8, (conversionBonusByCategory.get(row.category) ?? 0) + 2));
    }

    const categories = Object.entries(rules.category_mix).filter(([, qty]) => qty > 0);
    const fetchedByCategory = await Promise.all(
      categories.map(async ([category]) => {
        const products = await fetchShopeeCategoryProducts(category);
        return { category, products };
      }),
    );

    const allCandidates: Array<ShopeeProductNode & { score: number; velocity: number; velocityPerDay: number; newSales: number }> = [];
    const seenIds = new Set<string>();

    for (const { products } of fetchedByCategory) {
      for (const p of products) {
        if (seenIds.has(p.itemId)) continue;
        seenIds.add(p.itemId);
        const prev = prevSalesMap.get(p.itemId);
        const newSales = prev ? Math.max(0, p.sales - prev.sales) : 0;
        const days = prev
          ? Math.max(1, Math.round((Date.parse(today) - Date.parse(prev.date)) / 86400_000))
          : 1;
        const velocityPerDay = prev ? newSales / days : 0;
        allCandidates.push({
          ...p,
          score: 0,
          velocity: velocityPerDay,
          velocityPerDay,
          newSales,
        });
      }
    }

    for (const p of allCandidates) {
      p.score = scoreCandidate(p, p.velocityPerDay, conversionBonusByCategory.get(p.category) ?? 0, saturationPenaltyFor(p, allCandidates));
    }

    for (let i = 0; i < allCandidates.length; i += 500) {
      await context.supabase.from("product_snapshots").upsert(
        allCandidates.slice(i, i + 500).map((p) => ({
          user_id: context.userId,
          snapshot_date: today,
          item_id: p.itemId,
          shop_id: p.shopId,
          product_name: p.productName,
          category: p.category,
          price: p.priceMin,
          commission_rate: p.commissionRate,
          estimated_commission: p.commission,
          sales: p.sales,
          rating_star: p.ratingStar,
          image_url: p.imageUrl,
          product_link: p.productLink,
          offer_link: p.offerLink,
        })),
        { onConflict: "user_id,snapshot_date,item_id" },
      );
    }

    const eligible = allCandidates.filter(
      (p) =>
        !excludedIds.has(p.itemId) &&
        p.priceMin >= rules.min_price &&
        p.priceMin <= rules.max_price &&
        p.ratingStar >= rules.min_rating &&
        !isBaitPrice(p.priceMin, p.priceMax),
    );

    const selected = selectDailyCandidates(eligible, categories, rules.daily_total, rules.trending_count, 2);

    const rowsToInsert = await Promise.all(
      selected.map(async ({ product, selection_type }, index) => {
        const { video_template, music_track, suggested_slot, suggested_time } = assignSlotAndTemplate(index);
        const sub1 = CATEGORY_SLUGS[product.category] ?? "outros";
        const sub2 = video_template;
        const sub3 = suggested_slot;
        const sub4 = product.itemId;
        const affiliate_link = await createAffiliateShortLink(
          product.offerLink || product.productLink,
          [sub1, sub2, sub3, sub4],
        );
        const { benefits, caption, hashtags } = buildBenefitsAndCopy(product, selection_type === "trending");

        return {
          user_id: context.userId,
          queue_date: today,
          item_id: product.itemId,
          shop_id: product.shopId,
          product_name: product.productName,
          category: product.category,
          selection_type,
          score_value: product.score,
          sales_velocity: product.velocity,
          price: product.priceMin,
          commission_rate: product.commissionRate,
          estimated_commission: product.commission,
          sales: product.sales,
          rating_star: product.ratingStar,
          images: product.imageUrl ? [product.imageUrl] : [],
          benefits,
          caption,
          hashtags,
          affiliate_link,
          product_link: product.productLink,
          sub_id_1: sub1,
          sub_id_2: sub2,
          sub_id_3: sub3,
          sub_id_4: sub4,
          video_template,
          music_track,
          suggested_slot,
          suggested_time,
          ai_content_marked: true,
          status: "pendente",
        };
      }),
    );

    if (rowsToInsert.length > 0) {
      const { error } = await context.supabase
        .from("daily_queue_items")
        .upsert(rowsToInsert, { onConflict: "user_id,queue_date,item_id" });
      if (error) throw new Error(error.message);
    }

    return {
      ok: true,
      date: today,
      selectedCount: rowsToInsert.length,
      snapshotsSaved: allCandidates.length,
    };
  });

const updateItemSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["pendente", "aprovado", "postado", "descartado"]).optional(),
  video_template: z.enum(["zoom-dinamico", "split-oferta", "cards-beneficios", "flash-achado"]).optional(),
  music_track: z.enum(["upbeat-pop", "lofi-suave", "batida-viral", "acustico-leve"]).optional(),
  caption: z.string().max(1000).optional(),
  hashtags: z.string().max(500).optional(),
  benefits: z.array(z.string().max(120)).max(5).optional(),
  ai_content_marked: z.boolean().optional(),
});

export const updateQueueItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => updateItemSchema.parse(input))
  .handler(async ({ data, context }) => {
    const patch: Database["public"]["Tables"]["daily_queue_items"]["Update"] = {};
    if (data.status !== undefined) {
      patch.status = data.status;
      patch.posted_at = data.status === "postado" ? new Date().toISOString() : null;
    }
    if (data.video_template !== undefined) patch.video_template = data.video_template;
    if (data.music_track !== undefined) patch.music_track = data.music_track;
    if (data.caption !== undefined) patch.caption = data.caption;
    if (data.hashtags !== undefined) patch.hashtags = data.hashtags;
    if (data.benefits !== undefined) patch.benefits = data.benefits;
    if (data.ai_content_marked !== undefined) patch.ai_content_marked = data.ai_content_marked;

    const { error } = await context.supabase
      .from("daily_queue_items")
      .update(patch)
      .eq("id", data.id)
      .eq("user_id", context.userId);

    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const syncConversions = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const conversions = await fetchShopeeConversions(30);
    if (conversions.length > 0) {
      const slugToCategory = Object.fromEntries(
        Object.entries(CATEGORY_SLUGS).map(([cat, slug]) => [slug, cat]),
      );

      const { error } = await context.supabase.from("conversion_reports").upsert(
        conversions.map((c) => ({
          user_id: context.userId,
          conversion_id: c.conversionId,
          purchase_time: new Date(c.purchaseTime * 1000).toISOString(),
          item_id: c.itemId,
          product_name: c.productName,
          category: slugToCategory[c.subIds[0] ?? ""] ?? (c.subIds[0] || "Geral"),
          video_template: c.subIds[1] ?? "zoom-dinamico",
          suggested_slot: c.subIds[2] ?? "manha",
          sub_id_1: c.subIds[0] ?? "",
          sub_id_2: c.subIds[1] ?? "",
          sub_id_3: c.subIds[2] ?? "",
          sub_id_4: c.subIds[3] ?? "",
          order_amount: c.orderAmount,
          net_commission: c.netCommission,
          conversion_status: c.conversionStatus,
        })),
        { onConflict: "user_id,conversion_id" },
      );
      if (error) throw new Error(error.message);
    }
    return { ok: true, syncedCount: conversions.length };
  });

export const getConversionStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: rows, error } = await context.supabase
      .from("conversion_reports")
      .select("*")
      .eq("user_id", context.userId)
      .order("purchase_time", { ascending: false })
      .limit(3000);

    if (error) throw new Error(error.message);
    const list = rows ?? [];

    const totalOrders = list.length;
    const totalRevenue = list.reduce((s, r) => s + Number(r.order_amount), 0);
    const totalCommission = list.reduce((s, r) => s + Number(r.net_commission), 0);

    const groupBy = (key: "category" | "video_template" | "suggested_slot") => {
      const map = new Map<string, { label: string; orders: number; revenue: number; commission: number }>();
      for (const r of list) {
        const k = r[key] || "Não informado";
        const cur = map.get(k) ?? { label: k, orders: 0, revenue: 0, commission: 0 };
        cur.orders += 1;
        cur.revenue += Number(r.order_amount);
        cur.commission += Number(r.net_commission);
        map.set(k, cur);
      }
      return Array.from(map.values()).sort((a, b) => b.commission - a.commission);
    };

    const productMap = new Map<string, { item_id: string; product_name: string; category: string; orders: number; commission: number }>();
    for (const r of list) {
      const k = r.item_id || r.product_name;
      const cur = productMap.get(k) ?? {
        item_id: r.item_id,
        product_name: r.product_name,
        category: r.category,
        orders: 0,
        commission: 0,
      };
      cur.orders += 1;
      cur.commission += Number(r.net_commission);
      productMap.set(k, cur);
    }

    return {
      totalOrders,
      totalRevenue,
      totalCommission,
      byCategory: groupBy("category"),
      byTemplate: groupBy("video_template"),
      bySlot: groupBy("suggested_slot"),
      topProducts: Array.from(productMap.values())
        .sort((a, b) => b.commission - a.commission)
        .slice(0, 10),
    };
  });