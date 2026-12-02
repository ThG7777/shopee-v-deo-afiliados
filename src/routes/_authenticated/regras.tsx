import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState, type FormEvent } from "react";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { getSelectionRules, saveSelectionRules } from "@/lib/shopee.functions";
import { DEFAULT_CATEGORY_MIX, type SelectionRulesDTO } from "@/lib/shopee-types";

export const Route = createFileRoute("/_authenticated/regras")({
  head: () => ({
    meta: [
      { title: "Regras de Seleção — Achado Studio" },
      { name: "description", content: "Ajuste o mix de categorias, faixa de preço, avaliação mínima e dias sem repetição." },
      { property: "og:title", content: "Regras de Seleção — Achado Studio" },
      { property: "og:description", content: "Configure as regras de curadoria diária da Shopee." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RegrasPage,
});

function RegrasPage() {
  const queryClient = useQueryClient();
  const fetchRules = useServerFn(getSelectionRules);
  const persistRules = useServerFn(saveSelectionRules);

  const { data, isLoading } = useQuery({
    queryKey: ["selection-rules"],
    queryFn: () => fetchRules(),
  });

  const [form, setForm] = useState<SelectionRulesDTO>({
    daily_total: 20,
    score_count: 16,
    trending_count: 4,
    min_price: 30,
    max_price: 150,
    min_rating: 4.7,
    cooldown_days: 14,
    category_mix: { ...DEFAULT_CATEGORY_MIX },
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data) setForm(data);
  }, [data]);

  const totalMix = Object.values(form.category_mix).reduce((s, n) => s + n, 0);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (form.min_price >= form.max_price) {
      toast.error("O preço mínimo deve ser menor que o preço máximo.");
      return;
    }
    setSaving(true);
    try {
      await persistRules({ data: form });
      await queryClient.invalidateQueries({ queryKey: ["selection-rules"] });
      toast.success("Regras salvas! Serão usadas na próxima geração da fila.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao salvar regras.");
    } finally {
      setSaving(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16 text-sm text-muted-foreground">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Carregando regras...
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Regras de Seleção</h1>
        <p className="text-sm text-muted-foreground">
          Ajuste a fórmula diária conforme os resultados das suas conversões.
        </p>
      </div>

      <section className="grid gap-4 rounded-2xl border border-border bg-card p-5 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Total por dia</label>
          <input
            type="number"
            min={1}
            max={50}
            value={form.daily_total}
            onChange={(e) => setForm({ ...form, daily_total: Number(e.target.value) })}
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Por pontuação</label>
          <input
            type="number"
            min={0}
            max={50}
            value={form.score_count}
            onChange={(e) => setForm({ ...form, score_count: Number(e.target.value) })}
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Em alta (aceleração)</label>
          <input
            type="number"
            min={0}
            max={50}
            value={form.trending_count}
            onChange={(e) => setForm({ ...form, trending_count: Number(e.target.value) })}
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
          />
        </div>
      </section>

      <section className="grid gap-4 rounded-2xl border border-border bg-card p-5 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Preço mínimo (R$)</label>
          <input
            type="number"
            min={1}
            step="1"
            value={form.min_price}
            onChange={(e) => setForm({ ...form, min_price: Number(e.target.value) })}
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Preço máximo (R$)</label>
          <input
            type="number"
            min={1}
            step="1"
            value={form.max_price}
            onChange={(e) => setForm({ ...form, max_price: Number(e.target.value) })}
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Avaliação mínima (★)</label>
          <input
            type="number"
            min={1}
            max={5}
            step="0.1"
            value={form.min_rating}
            onChange={(e) => setForm({ ...form, min_rating: Number(e.target.value) })}
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Não repetir produto (dias)</label>
          <input
            type="number"
            min={1}
            max={90}
            value={form.cooldown_days}
            onChange={(e) => setForm({ ...form, cooldown_days: Number(e.target.value) })}
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
          />
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">Mix por categoria</h2>
          <span className="text-xs font-medium text-muted-foreground">Soma atual: {totalMix}</span>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {Object.entries(form.category_mix).map(([cat, qty]) => (
            <div key={cat} className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2">
              <span className="text-sm text-foreground">{cat}</span>
              <input
                type="number"
                min={0}
                max={30}
                value={qty}
                onChange={(e) =>
                  setForm({
                    ...form,
                    category_mix: { ...form.category_mix, [cat]: Number(e.target.value) },
                  })
                }
                className="w-16 rounded-lg border border-input bg-background px-2 py-1 text-center text-sm"
              />
            </div>
          ))}
        </div>
      </section>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
      >
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        Salvar regras
      </button>
    </form>
  );
}