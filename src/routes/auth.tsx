import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Film, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Entrar — Achado Studio" },
      { name: "description", content: "Acesse sua conta do Achado Studio para gerenciar sua fila diária de vídeos da Shopee." },
      { property: "og:title", content: "Entrar — Achado Studio" },
      { property: "og:description", content: "Acesse sua conta do Achado Studio." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [confirmationSent, setConfirmationSent] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        navigate({ to: "/fila", replace: true });
      }
    });
  }, [navigate]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        toast.success("Link de redefinição enviado para seu e-mail.");
        setMode("login");
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        if (data.session) {
          navigate({ to: "/fila", replace: true });
        } else {
          setConfirmationSent(true);
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        navigate({ to: "/fila", replace: true });
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não foi possível autenticar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-sm">
        <Link to="/" className="mb-6 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Film className="h-5 w-5" />
          </div>
          <span className="font-display text-lg font-bold">Achado Studio</span>
        </Link>

        {confirmationSent ? (
          <div className="space-y-3">
            <h1 className="text-xl font-bold">Confirme seu e-mail</h1>
            <p className="text-sm text-muted-foreground">
              Enviamos um link de confirmação para <strong>{email}</strong>. Clique no link para ativar sua conta e entrar.
            </p>
            <button
              type="button"
              onClick={() => {
                setConfirmationSent(false);
                setMode("login");
              }}
              className="w-full rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Voltar para o login
            </button>
          </div>
        ) : (
          <>
            <h1 className="text-xl font-bold text-foreground">
              {mode === "login"
                ? "Entrar na sua conta"
                : mode === "signup"
                  ? "Criar conta"
                  : "Recuperar senha"}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {mode === "forgot"
                ? "Informe seu e-mail para receber o link de redefinição."
                : "Use seu e-mail e senha para acessar a fila diária."}
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label htmlFor="email" className="mb-1 block text-xs font-medium text-foreground">
                  E-mail
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="voce@exemplo.com"
                />
              </div>

              {mode !== "forgot" && (
                <div>
                  <label htmlFor="password" className="mb-1 block text-xs font-medium text-foreground">
                    Senha
                  </label>
                  <input
                    id="password"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    placeholder="Mínimo 6 caracteres"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {mode === "login"
                  ? "Entrar"
                  : mode === "signup"
                    ? "Criar conta"
                    : "Enviar link"}
              </button>
            </form>

            <div className="mt-5 flex flex-col gap-2 text-center text-xs text-muted-foreground">
              {mode === "login" && (
                <>
                  <button type="button" onClick={() => setMode("forgot")} className="hover:text-foreground">
                    Esqueci minha senha
                  </button>
                  <button type="button" onClick={() => setMode("signup")} className="font-medium text-primary hover:underline">
                    Ainda não tem conta? Criar agora
                  </button>
                </>
              )}
              {mode !== "login" && (
                <button type="button" onClick={() => setMode("login")} className="font-medium text-primary hover:underline">
                  Já tenho conta — voltar ao login
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}