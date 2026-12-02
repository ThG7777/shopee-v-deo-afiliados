import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import {
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Film,
  Flame,
  Link2,
  Loader2,
  RefreshCw,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { generateDailyQueue, getDailyQueue, updateQueueItem } from "@/lib/shopee.functions";
import {
  TIME_SLOTS,
  formatBRL,
  getSlotLabel,
  getTemplateLabel,
  type QueueItemDTO,
} from "@/lib/shopee-types";
import { VideoStudioModal } from "@/components/VideoStudioModal";

export const Route = createFileRoute("/_authenticated/fila")({
  head: () => ({
    meta: [
      { title: "Fila do Dia — Achado Studio" },
      { name: "description", content: "Revise os 20 produtos do dia, renderize os vídeos de 12s e poste na Shopee Vídeo." },
      { property: "og:title", content: "Fila do Dia — Achado Studio" },
      { property: "og:description", content: "Fila diária de aprovação e postagem para Shopee Vídeo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: FilaPage,
});

function FilaPage() {
  const queryClient = useQueryClient();
  const fetchQueue = useServerFn(getDailyQueue);
  const runGenerate = useServerFn(generateDailyQueue);
  const runUpdate = useServerFn(updateQueueItem);

  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [slotFilter, setSlotFilter] = useState<string>("todos");
  const [generating, setGenerating] = useState(false);
  const [studioItem, setStudioItem] = useState<QueueItemDTO | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["daily-queue", selectedDate],
    queryFn: () => fetchQueue({ data: { date: selectedDate } }),
  });

  const items = data?.items ?? [];
  const visibleItems = items.filter((item) => {
    if (slotFilter === "todos") return item.status !== "descartado";
    return item.suggested_slot === slotFilter && item.status !== "descartado";
  });

  const postedCount = items.filter((i) => i.status === "postado").length;
  const activeCount = items.filter((i) => i.status !== "descartado").length;
  const trendingCount = items.filter((i) => i.selection_type === "trending" && i.status !== "descartado").length;

  async function handleGenerate() {
    setGenerating(true);
    try {
      const res = await runGenerate();
      await queryClient.invalidateQueries({ queryKey: ["daily-queue"] });
      toast.success(
        `Fila gerada: ${res.selectedCount} produtos selecionados (${res.snapshotsSaved} snapshots salvos).`,
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao buscar produtos da Shopee.");
    } finally {
      setGenerating(false);
    }
  }

  async function handleCopy(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} copiado!`);
    } catch {
      toast.error("Não foi possível copiar para a área de transferência.");
    }
  }

  async function handleStatus(id: string, status: QueueItemDTO["status"]) {
    try {
      await runUpdate({ data: { id, status } });
      await queryClient.invalidateQueries({ queryKey: ["daily-queue", selectedDate] });
      toast.success(
        status === "postado"
          ? "Marcado como postado!"
          : status === "aprovado"
            ? "Item aprovado!"
            : "Item descartado.",
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao atualizar status.");
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Fila do Dia</h1>
          <p className="text-sm text-muted-foreground">
            {activeCount} produtos ativos · {postedCount} postados · {trendingCount} em alta
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground"
          />
          <button
            type="button"
            disabled={generating}
            onClick={handleGenerate}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
          >
            {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            {generating ? "Buscando na Shopee..." : "Gerar fila de hoje"}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {[
          { id: "todos", label: "Todos os horários" },
          ...TIME_SLOTS.map((s) => ({ id: s.id, label: s.label })),
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSlotFilter(tab.id)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              slotFilter === tab.id
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-16 text-sm text-muted-foreground">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Carregando fila...
        </div>
      ) : visibleItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
          <Film className="mx-auto h-8 w-8 text-primary" />
          <h2 className="mt-3 text-base font-semibold text-foreground">Nenhum produto na fila desta data</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Clique em <strong>Gerar fila de hoje</strong> para buscar os 20 melhores produtos da Shopee Brasil.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {visibleItems.map((item) => (
            <article
              key={item.id}
              className={`flex flex-col gap-3 rounded-2xl border bg-card p-4 transition-colors ${
                item.status === "postado" ? "border-border/60 opacity-75" : "border-border"
              }`}
            >
              <div className="flex gap-3">
                {item.images[0] ? (
                  <img
                    src={item.images[0]}
                    alt={item.product_name}
                    className="h-24 w-24 shrink-0 rounded-xl border border-border object-cover"
                  />
                ) : (
                  <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                    <Film className="h-6 w-6" />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-md bg-secondary px-2 py-0.5 text-[11px] font-semibold text-secondary-foreground">
                      {item.category}
                    </span>
                    {item.selection_type === "trending" ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-accent px-2 py-0.5 text-[11px] font-semibold text-accent-foreground">
                        <Flame className="h-3 w-3" /> Em Alta
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                        <Sparkles className="h-3 w-3" /> Score {item.score_value}
                      </span>
                    )}
                    <span className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-foreground">
                      <Clock className="h-3.5 w-3.5 text-primary" />
                      {getSlotLabel(item.suggested_slot)} · {item.suggested_time}
                    </span>
                  </div>

                  <h2 className="mt-1.5 line-clamp-2 text-sm font-semibold leading-snug text-foreground">
                    {item.product_name}
                  </h2>

                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <strong className="text-sm text-foreground">{formatBRL(item.price)}</strong>
                    <span>Comissão ~{formatBRL(item.estimated_commission)}</span>
                    <span>★ {item.rating_star.toFixed(1)}</span>
                    <span>{item.sales.toLocaleString("pt-BR")} vendas</span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-muted/60 p-3 text-xs text-foreground">
                <p className="line-clamp-2">{item.caption}</p>
                <p className="mt-1 font-medium text-primary">{item.hashtags}</p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>Modelo: <strong className="text-foreground">{getTemplateLabel(item.video_template)}</strong></span>
                <label className="inline-flex items-center gap-1.5 font-medium text-foreground">
                  <input
                    type="checkbox"
                    checked={item.ai_content_marked}
                    onChange={(e) =>
                      runUpdate({ data: { id: item.id, ai_content_marked: e.target.checked } }).then(() =>
                        queryClient.invalidateQueries({ queryKey: ["daily-queue", selectedDate] }),
                      )
                    }
                    className="h-3.5 w-3.5 accent-primary"
                  />
                  Marcar conteúdo criado por IA
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1 sm:grid-cols-4">
                <button
                  type="button"
                  onClick={() => setStudioItem(item)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                >
                  <Film className="h-3.5 w-3.5" /> Vídeo 12s
                </button>

                <button
                  type="button"
                  onClick={() => handleCopy(`${item.caption}\n\n${item.hashtags}`, "Legenda + hashtags")}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2 text-xs font-medium text-foreground hover:bg-muted"
                >
                  <Copy className="h-3.5 w-3.5" /> Legenda
                </button>

                <button
                  type="button"
                  onClick={() => handleCopy(item.affiliate_link || item.product_link, "Link de afiliado")}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2 text-xs font-medium text-foreground hover:bg-muted"
                >
                  <Link2 className="h-3.5 w-3.5" /> Link sub-ID
                </button>

                <a
                  href={item.affiliate_link || item.product_link}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2 text-xs font-medium text-foreground hover:bg-muted"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Abrir
                </a>
              </div>

              <div className="flex items-center justify-between border-t border-border pt-2.5">
                <span className="text-[11px] text-muted-foreground">
                  sub-IDs: {item.sub_id_1}/{item.sub_id_2}/{item.sub_id_3}
                </span>
                <div className="flex items-center gap-1.5">
                  {item.status !== "postado" ? (
                    <button
                      type="button"
                      onClick={() => handleStatus(item.id, "postado")}
                      className="inline-flex items-center gap-1 rounded-lg bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground hover:bg-accent"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Marcar postado
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Postado
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleStatus(item.id, "descartado")}
                    className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-destructive"
                    aria-label="Descartar produto"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {studioItem && (
        <VideoStudioModal
          item={studioItem}
          onClose={() => setStudioItem(null)}
          onSaveSettings={async (patch) => {
            await runUpdate({ data: { id: studioItem.id, ...patch } });
            await queryClient.invalidateQueries({ queryKey: ["daily-queue", selectedDate] });
          }}
        />
      )}
    </div>
  );
}