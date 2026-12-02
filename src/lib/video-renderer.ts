import { formatBRL, type MusicTrackId, type QueueItemDTO, type VideoTemplateId } from "./shopee-types";

export const VIDEO_DURATION_SEC = 12;
const WIDTH = 720;
const HEIGHT = 1280;

export function getProxiedImageUrl(url: string): string {
  if (!url) return "";
  if (url.startsWith("data:") || url.startsWith("blob:") || url.startsWith("/")) return url;
  return `/api/image-proxy?url=${encodeURIComponent(url)}`;
}

export async function loadImageForCanvas(url: string): Promise<HTMLImageElement | null> {
  if (!url) return null;
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = getProxiedImageUrl(url);
  });
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines = 2): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
      if (lines.length >= maxLines) break;
    } else {
      current = test;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function drawVideoFrame(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  item: Pick<QueueItemDTO, "product_name" | "price" | "rating_star" | "sales" | "category" | "benefits" | "selection_type">,
  template: VideoTemplateId,
  elapsedSec: number,
) {
  const t = Math.min(Math.max(elapsedSec, 0), VIDEO_DURATION_SEC);
  const sceneIndex = Math.min(3, Math.floor(t / 3));
  const sceneProgress = (t % 3) / 3;

  ctx.save();
  ctx.fillStyle = "#181210";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  if (img) {
    ctx.save();
    ctx.filter = "blur(28px) brightness(0.42)";
    const bgScale = Math.max(WIDTH / img.width, HEIGHT / img.height) * 1.15;
    const bw = img.width * bgScale;
    const bh = img.height * bgScale;
    ctx.drawImage(img, (WIDTH - bw) / 2, (HEIGHT - bh) / 2, bw, bh);
    ctx.restore();

    ctx.save();
    const zoom = sceneIndex % 2 === 0 ? 1 + sceneProgress * 0.14 : 1.14 - sceneProgress * 0.12;
    const panX = sceneIndex === 1 ? (sceneProgress - 0.5) * 44 : sceneIndex === 2 ? (0.5 - sceneProgress) * 44 : 0;
    const boxW = template === "split-oferta" ? 620 : 600;
    const boxH = template === "split-oferta" ? 640 : 680;
    const boxX = (WIDTH - boxW) / 2;
    const boxY = template === "split-oferta" ? 130 : 210;

    drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 36);
    ctx.clip();

    const fitScale = Math.max(boxW / img.width, boxH / img.height) * zoom;
    const drawW = img.width * fitScale;
    const drawH = img.height * fitScale;
    ctx.drawImage(img, boxX + (boxW - drawW) / 2 + panX, boxY + (boxH - drawH) / 2, drawW, drawH);
    ctx.restore();

    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 36);
    ctx.stroke();
  }

  const accentColor =
    template === "zoom-dinamico"
      ? "#EE4D2D"
      : template === "split-oferta"
        ? "#F97316"
        : template === "cards-beneficios"
          ? "#10B981"
          : "#E11D48";

  // Top badge
  const badgeText =
    item.selection_type === "trending" ? "EM ALTA NA SHOPEE" : item.category.toUpperCase();
  ctx.fillStyle = accentColor;
  drawRoundedRect(ctx, 56, 62, 340, 56, 28);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "700 24px 'Space Grotesk', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(badgeText.slice(0, 22), 226, 90);

  // Rating pill
  ctx.fillStyle = "rgba(0,0,0,0.62)";
  drawRoundedRect(ctx, WIDTH - 220, 62, 164, 56, 28);
  ctx.fill();
  ctx.fillStyle = "#FBBF24";
  ctx.font = "700 24px 'DM Sans', sans-serif";
  ctx.fillText(`★ ${item.rating_star.toFixed(1)}`, WIDTH - 138, 90);

  // Bottom content area
  const panelY = template === "split-oferta" ? 810 : 920;
  ctx.fillStyle = "rgba(18, 14, 12, 0.88)";
  drawRoundedRect(ctx, 44, panelY, WIDTH - 88, HEIGHT - panelY - 52, 32);
  ctx.fill();

  const slideOffset = Math.max(0, (1 - Math.min(1, sceneProgress * 3.5)) * 24);
  ctx.textAlign = "left";
  ctx.textBaseline = "top";

  if (sceneIndex === 0) {
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 34px 'Space Grotesk', sans-serif";
    const titleLines = wrapText(ctx, item.product_name, WIDTH - 150, 2);
    titleLines.forEach((line, i) => {
      ctx.fillText(line, 76, panelY + 32 + i * 44 + slideOffset);
    });
    const pulse = 1 + Math.sin(t * 7) * 0.03;
    ctx.save();
    ctx.translate(76, panelY + 140);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = accentColor;
    drawRoundedRect(ctx, 0, 0, 280, 72, 18);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 36px 'Space Grotesk', sans-serif";
    ctx.fillText(formatBRL(item.price), 24, 18);
    ctx.restore();
  } else if (sceneIndex === 1 || sceneIndex === 2) {
    const benefitIdx = sceneIndex - 1;
    const benefitText = item.benefits[benefitIdx] || item.benefits[0] || `Nota ${item.rating_star.toFixed(1)} na Shopee`;
    ctx.fillStyle = accentColor;
    ctx.font = "700 22px 'Space Grotesk', sans-serif";
    ctx.fillText(sceneIndex === 1 ? "POR QUE VALE A PENA" : "DESTAQUE DO DIA", 76, panelY + 34);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 36px 'DM Sans', sans-serif";
    const bLines = wrapText(ctx, benefitText, WIDTH - 150, 3);
    bLines.forEach((line, i) => {
      ctx.fillText(line, 76, panelY + 76 + i * 46 + slideOffset);
    });
  } else {
    ctx.fillStyle = "#FBBF24";
    ctx.font = "700 24px 'Space Grotesk', sans-serif";
    ctx.fillText("ACHADINHO VERIFICADO", 76, panelY + 32);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 42px 'Space Grotesk', sans-serif";
    ctx.fillText(formatBRL(item.price), 76, panelY + 74 + slideOffset);
    ctx.fillStyle = "rgba(255,255,255,0.88)";
    ctx.font = "600 26px 'DM Sans', sans-serif";
    ctx.fillText("Toque no produto vinculado abaixo ↓", 76, panelY + 144);
  }

  // Progress bar at bottom
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.fillRect(0, HEIGHT - 10, WIDTH, 10);
  ctx.fillStyle = accentColor;
  ctx.fillRect(0, HEIGHT - 10, (t / VIDEO_DURATION_SEC) * WIDTH, 10);

  ctx.restore();
}

function scheduleEmbeddedTrack(ctx: AudioContext, dest: MediaStreamAudioDestinationNode, track: MusicTrackId) {
  const bpm = track === "upbeat-pop" ? 122 : track === "lofi-suave" ? 88 : track === "batida-viral" ? 128 : 104;
  const stepSec = 60 / bpm / 2;
  const chords: Record<MusicTrackId, number[]> = {
    "upbeat-pop": [261.63, 329.63, 392.0, 523.25, 293.66, 349.23, 440.0, 392.0],
    "lofi-suave": [220.0, 261.63, 329.63, 392.0, 196.0, 246.94, 293.66, 349.23],
    "batida-viral": [293.66, 349.23, 440.0, 587.33, 261.63, 329.63, 392.0, 523.25],
    "acustico-leve": [246.94, 293.66, 369.99, 493.88, 220.0, 277.18, 329.63, 440.0],
  };
  const notes = chords[track];
  const master = ctx.createGain();
  master.gain.value = 0.16;
  master.connect(dest);

  const now = ctx.currentTime;
  const totalSteps = Math.ceil(VIDEO_DURATION_SEC / stepSec);
  for (let i = 0; i < totalSteps; i++) {
    const start = now + i * stepSec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = track === "lofi-suave" ? "sine" : track === "batida-viral" ? "triangle" : "sine";
    osc.frequency.setValueAtTime(notes[i % notes.length] ?? 261.63, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(0.35, start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, start + stepSec * 0.9);
    osc.connect(gain);
    gain.connect(master);
    osc.start(start);
    osc.stop(start + stepSec);
  }
}

export async function renderProductVideoBlob(
  item: QueueItemDTO,
  template: VideoTemplateId,
  track: MusicTrackId,
  onProgress?: (pct: number) => void,
): Promise<{ blob: Blob; ext: string }> {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D indisponível neste navegador.");

  const img = await loadImageForCanvas(item.images[0] ?? "");

  const videoStream = canvas.captureStream(30);
  const audioCtx = new AudioContext();
  const audioDest = audioCtx.createMediaStreamDestination();
  scheduleEmbeddedTrack(audioCtx, audioDest, track);

  const combinedStream = new MediaStream([
    ...videoStream.getVideoTracks(),
    ...audioDest.stream.getAudioTracks(),
  ]);

  const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
    ? "video/webm;codecs=vp9,opus"
    : MediaRecorder.isTypeSupported("video/webm")
      ? "video/webm"
      : "video/mp4";

  const recorder = new MediaRecorder(combinedStream, { mimeType, videoBitsPerSecond: 3_500_000 });
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  const donePromise = new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
    recorder.onerror = () => reject(new Error("Falha ao gravar o vídeo no navegador."));
  });

  recorder.start(250);
  const startMs = performance.now();

  await new Promise<void>((resolve) => {
    function step() {
      const elapsedSec = (performance.now() - startMs) / 1000;
      drawVideoFrame(ctx!, img, item, template, elapsedSec);
      onProgress?.(Math.min(100, Math.round((elapsedSec / VIDEO_DURATION_SEC) * 100)));
      if (elapsedSec < VIDEO_DURATION_SEC) {
        requestAnimationFrame(step);
      } else {
        resolve();
      }
    }
    requestAnimationFrame(step);
  });

  recorder.stop();
  const blob = await donePromise;
  await audioCtx.close();

  return { blob, ext: mimeType.includes("mp4") ? "mp4" : "webm" };
}