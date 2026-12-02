import { useEffect, useRef, useState } from "react";
import { Download, Loader2, Music, Play, Square, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import {
  MUSIC_TRACKS,
  VIDEO_TEMPLATES,
  type MusicTrackId,
  type QueueItemDTO,
  type VideoTemplateId,
} from "@/lib/shopee-types";
import {
  VIDEO_DURATION_SEC,
  drawVideoFrame,
  loadImageForCanvas,
  renderProductVideoBlob,
} from "@/lib/video-renderer";

interface Props {
  item: QueueItemDTO;
  onClose: () => void;
  onSaveSettings: (patch: {
    video_template: VideoTemplateId;
    music_track: MusicTrackId;
    benefits: string[];
  }) => Promise<void>;
}

export function VideoStudioModal({ item, onClose, onSaveSettings }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [template, setTemplate] = useState<VideoTemplateId>(item.video_template);
  const [track, setTrack] = useState<MusicTrackId>(item.music_track);
  const [benefits, setBenefits] = useState<string[]>(
    item.benefits.length >= 2 ? item.benefits : ["Alta avaliação na Shopee", "Ótimo custo-benefício"],
  );
  const [isPlaying, setIsPlaying] = useState(true);
  const [rendering, setRendering] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let active = true;
    let rafId = 0;
    let img: HTMLImageElement | null = null;
    const start = performance.now();

    loadImageForCanvas(item.images[0] ?? "").then((loaded) => {
      img = loaded;
    });

    const tick = () => {
      if (!active) return;
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (ctx) {
        const elapsed = isPlaying ? ((performance.now() - start) / 1000) % VIDEO_DURATION_SEC : 0.8;
        drawVideoFrame(ctx, img, { ...item, benefits }, template, elapsed);
      }
      if (isPlaying) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      active = false;
      cancelAnimationFrame(rafId);
    };
  }, [item, template, benefits, isPlaying]);

  async function handleRenderDownload() {
    setRendering(true);
    setProgress(0);
    try {
      await onSaveSettings({ video_template: template, music_track: track, benefits });
      const { blob, ext } = await renderProductVideoBlob(
        { ...item, benefits },
        template,
        track,
        setProgress,
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `shopee-${item.item_id}-${template}.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success("Vídeo de 12s renderizado e baixado!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao renderizar vídeo.");
    } finally {
      setRendering(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/60 p-3 backdrop-blur-xs">
      <div className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
          <div>
            <h2 className="text-base font-semibold text-foreground">Estúdio de Vídeo Vertical (12s)</h2>
            <p className="text-xs text-muted-foreground line-clamp-1">{item.product_name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Fechar estúdio"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid flex-1 gap-5 overflow-y-auto p-5 md:grid-cols-[270px_1fr]">
          <div className="flex flex-col items-center gap-3">
            <div className="relative overflow-hidden rounded-2xl border border-border bg-foreground shadow-lg">
              <canvas ref={canvasRef} width={720} height={1280} className="h-[440px] w-[248px] object-cover" />
            </div>
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
            >
              {isPlaying ? <Square className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {isPlaying ? "Pausar prévia" : "Reproduzir prévia"}
            </button>
          </div>

          <div className="flex flex-col gap-4">
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <Sparkles className="h-3.5 w-3.5 text-primary" /> Modelo visual
              </label>
              <div className="grid grid-cols-2 gap-2">
                {VIDEO_TEMPLATES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTemplate(t.id)}
                    className={`rounded-xl border p-2.5 text-left transition-colors ${
                      template === t.id
                        ? "border-primary bg-accent text-accent-foreground"
                        : "border-border bg-background hover:bg-muted"
                    }`}
                  >
                    <div className="text-sm font-semibold">{t.label}</div>
                    <div className="mt-0.5 text-xs text-muted-foreground">{t.description}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <Music className="h-3.5 w-3.5 text-primary" /> Trilha embutida
              </label>
              <div className="grid grid-cols-2 gap-2">
                {MUSIC_TRACKS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setTrack(m.id)}
                    className={`rounded-lg border px-3 py-2 text-left text-sm font-medium transition-colors ${
                      track === m.id
                        ? "border-primary bg-accent text-accent-foreground"
                        : "border-border bg-background hover:bg-muted"
                    }`}
                  >
                    {m.label} <span className="text-xs text-muted-foreground">· {m.bpm} BPM</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Textos animados de benefícios
              </label>
              <div className="space-y-2">
                {benefits.slice(0, 3).map((b, idx) => (
                  <input
                    key={idx}
                    type="text"
                    value={b}
                    onChange={(e) => {
                      const next = [...benefits];
                      next[idx] = e.target.value;
                      setBenefits(next);
                    }}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    placeholder={`Benefício ${idx + 1}`}
                  />
                ))}
              </div>
            </div>

            <div className="mt-auto pt-2">
              <button
                type="button"
                disabled={rendering}
                onClick={handleRenderDownload}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
              >
                {rendering ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Renderizando vídeo ({progress}%)...
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    Renderizar e Baixar Vídeo (12s)
                  </>
                )}
              </button>
              <p className="mt-2 text-center text-xs text-muted-foreground">
                Renderizado 100% no seu navegador com música embutida · Custo zero de servidor.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}