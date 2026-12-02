import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { getConversionStats, syncConversions } from "@/lib/shopee.functions";
import { formatBRL, getSlotLabel, getTemplateLabel } from "@/lib/shopee-types";

export const Route = createFileRoute("/_authenticated/resultados")({
  head: () => ({
    meta: [
      { title: "Resultados — Achado Studio" },
      { name: "description", content: "Acompanhe conversões e comissões da Shopee por categoria, modelo de vídeo, horário e produto." },
      { property: "og:title", content: "Resultados — Achado Studio" },
      { property: "og:description", content: "Relatório de conversões por sub-IDs da Shopee Afiliados." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResultadosPage,
});

function ResultadosPage() {
  const queryClient = useQueryClient();
  const fetchStats = useServerFn(getConversionStats);
  const runSync = useServerFn(syncConversions);
  const [syncing, setSyncing] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["conversion-stats"],
    queryFn: () => fetchStats(),
  });

  async function handleSync() {
    setSyncing(true);
    try {
      const res = await runSync();
      await queryClient.invalidateQueries({ queryKey: ["conversion-stats"] });
      toast.success(`Sincronização concluída: ${res.syncedCount} conversões importadas da Shopee.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao sincronizar conversões da Shopee.");
    } finally {
      setSyncing(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Resultados por Sub-ID</h1>
          <p className="text-sm text-muted-foreground">
            Conversões sincronizadas da API de Afiliados da Shopee nos últimos 30 dias.
          </p>
        </div>
        <button
          type="button"
          disabled={syncing}
          onClick={handleSync}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
        >
          {syncing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          {syncing ? "Sincronizando..." : "Sincronizar da Shopee"}
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-16 text-sm text-muted-foreground">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Carregando métricas...
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-border bg-card p-4">
              <div className="text-xs font-medium text-muted-foreground">Comissão líquida</div>
              <div className="mt-1 font-display text-2xl font-bold text-primary">
                {formatBRL(data?.totalCommission ?? 0)}
              </div>
            </div>
            <div className="rounded-2xl border border-border bg-card p-4">
              <div className="text-xs font-medium text-muted-foreground">Vendas geradas</div>
              <div className="mt-1 font-display text-2xl font-bold text-foreground">
                {formatBRL(data?.totalRevenue ?? 0)}
              </div>
            </div>
            <div className="rounded-2xl border border-border bg-card p-4">
              <div className="text-xs font-medium text-muted-foreground">Pedidos convertidos</div>
              <div className="mt-1 font-display text-2xl font-bold text-foreground">
                {data?.totalOrders ?? 0}
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <BreakdownCard title="Por categoria" rows={data?.byCategory ?? []} />
            <BreakdownCard
              title="Por modelo de vídeo"
              rows={(data?.byTemplate ?? []).map((r) => ({ ...r, label: getTemplateLabel(r.label) }))}
            />
            <BreakdownCard
              title="Por horário"
              rows={(data?.bySlot ?? []).map((r) => ({ ...r, label: getSlotLabel(r.label) }))}
            />
          </div>

          <section className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-base font-semibold text-foreground">Top produtos convertidos</h2>
            {(data?.topProducts ?? []).length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                Nenhuma conversão sincronizada ainda. Poste os vídeos usando os links com sub-ID e clique em Sincronizar da Shopee.
              </p>
            ) : (
              <div className="mt-3 divide-y divide-border">
                {data?.topProducts.map((p) => (
                  <div key={p.item_id || p.product_name} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <div className="min-w-0">
                      <div className="truncate font-medium text-foreground">{p.product_name}</div>
                      <div className="text-xs text-muted-foreground">{p.category} · {p.orders} pedido(s)</div>
                    </div>
                    <div className="shrink-0 font-semibold text-primary">{formatBRL(p.commission)}</div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function BreakdownCard({
  title,
  rows,
}: {
  title: string;
  rows: Array<{ label: string; orders: number; commission: number }>;
}) {
  return (
    <section className="rounded-2xl border border-border bg-card p-4">
      <h2 className="text-sm font-semibold text-foreground">{title}</h2>
      {rows.length === 0 ? (
        <p className="mt-3 text-xs text-muted-foreground">Sem dados ainda.</p>
      ) : (
        <div className="mt-3 space-y-2.5">
          {rows.map((r) => (
            <div key={r.label} className="flex items-center justify-between text-xs">
              <span className="truncate text-foreground">{r.label}</span>
              <span className="shrink-0 font-semibold text-muted-foreground">
                {r.orders} ped. · <strong className="text-foreground">{formatBRL(r.commission)}</strong>
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}