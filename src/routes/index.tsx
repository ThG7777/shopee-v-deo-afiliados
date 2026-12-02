import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, Film, BarChart3, SlidersHorizontal, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Achado Studio — Vídeos Diários Shopee Afiliado" },
      {
        name: "description",
        content: "Ferramenta diária para selecionar 20 produtos da Shopee Brasil, renderizar vídeos verticais de 12s no navegador e acompanhar conversões por sub-ID.",
      },
      { property: "og:title", content: "Achado Studio — Vídeos Diários Shopee Afiliado" },
      {
        property: "og:description",
        content: "Ferramenta diária para selecionar 20 produtos da Shopee Brasil, renderizar vídeos verticais de 12s no navegador e acompanhar conversões por sub-ID.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        navigate({ to: "/fila", replace: true });
      } else {
        setChecking(false);
      }
    });
  }, [navigate]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Film className="h-5 w-5" />
          </div>
          <span className="font-display text-lg font-bold tracking-tight">Achado Studio</span>
        </div>
        <Link
          to="/auth"
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Entrar <ArrowRight className="h-4 w-4" />
        </Link>
      </header>

      <main className="mx-auto max-w-5xl px-5 pb-20 pt-12 md:pt-20">
        <p className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
          <Sparkles className="h-3.5 w-3.5" /> Shopee Vídeo · Afiliados Brasil
        </p>
        <h1 className="mt-4 max-w-2xl text-4xl font-bold tracking-tight text-foreground md:text-5xl">
          20 vídeos curtos por dia prontos para postar na Shopee Vídeo.
        </h1>
        <p className="mt-4 max-w-xl text-base text-muted-foreground">
          Seleção automática dos produtos mais rentáveis e em alta pela API de Afiliados da Shopee,
          renderização de vídeos verticais de 12 segundos direto no navegador e rastreamento de conversões por sub-ID.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/auth"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {checking ? "Verificando sessão..." : "Acessar minha fila diária"}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-16 grid gap-6 border-t border-border pt-10 md:grid-cols-3">
          <div>
            <Film className="h-5 w-5 text-primary" />
            <h2 className="mt-3 text-base font-semibold">Vídeos de 12s no navegador</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              4 modelos alternados com zoom, cortes rápidos, preço animado, fundo desfocado e trilhas embutidas — sem custo de renderização.
            </p>
          </div>
          <div>
            <SlidersHorizontal className="h-5 w-5 text-primary" />
            <h2 className="mt-3 text-base font-semibold">16 por pontuação + 4 em alta</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Mix por categoria ajustável, faixa de R$ 30–150, nota mínima 4,7 e trava de 14 dias para não repetir produtos.
            </p>
          </div>
          <div>
            <BarChart3 className="h-5 w-5 text-primary" />
            <h2 className="mt-3 text-base font-semibold">Sub-IDs e conversões</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Acompanhe vendas e comissões pela API da Shopee por categoria, modelo de vídeo, horário e produto.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
