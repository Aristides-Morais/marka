import { useEffect, useRef, useState } from "react";

type Props = {
  frameUrl: string; // ex: "/frames/alive/frame-{n}.webp"
  frameCount: number;
  fallbackImage?: string;
};

const pad = (n: number) => String(n).padStart(4, "0");
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export default function ScrollFramesHero({ frameUrl, frameCount, fallbackImage }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const section = canvas.closest("section") as HTMLElement | null;
    const total = Math.max(2, Math.floor(frameCount));
    const images: (HTMLImageElement | null)[] = new Array(total).fill(null);
    let current = 0;
    let raf = 0;
    let alive = true;

    const draw = () => {
      let img = images[current];
      for (let i = current; i >= 0 && !img; i--) img = images[i];
      for (let i = current; i < total && !img; i++) img = images[i];
      if (!img) return;
      const cw = canvas.width;
      const ch = canvas.height;
      const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const w = img.naturalWidth * scale;
      const h = img.naturalHeight * scale;
      ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, canvas.clientWidth * dpr);
      canvas.height = Math.max(1, canvas.clientHeight * dpr);
      draw();
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (!section) return;
        const rect = section.getBoundingClientRect();
        const range = Math.max(1, rect.height - window.innerHeight);
        const progress = clamp(-rect.top / range, 0, 1);
        const idx = Math.round(progress * (total - 1));
        if (idx !== current) {
          current = idx;
          draw();
        }
      });
    };

    const load = (i: number) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          if (alive) {
            images[i] = img;
            if (i === current) draw();
          }
          resolve();
        };
        img.onerror = () => {
          if (i === 0 && alive) setFailed(true);
          resolve();
        };
        img.src = frameUrl.replace("{n}", pad(i + 1));
      });

    // Carrega o 1.º frame, depois os restantes em ordem (6 de cada vez)
    (async () => {
      await load(0);
      let next = 1;
      const worker = async () => {
        while (alive && next < total) {
          const i = next++;
          await load(i);
        }
      };
      await Promise.all(Array.from({ length: 6 }, worker));
    })();

    resize();
    onScroll();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
    };
  }, [frameUrl, frameCount]);

  return (
    <div className="absolute inset-0 overflow-hidden bg-black">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      {failed && fallbackImage && (
        <img src={fallbackImage} alt="Hero" className="absolute inset-0 h-full w-full object-cover opacity-60" />
      )}
      <div className="absolute inset-0 bg-black/30 pointer-events-none" />
    </div>
  );
}