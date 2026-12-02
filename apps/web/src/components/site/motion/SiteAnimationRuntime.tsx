import { useEffect, useMemo } from "react";

type Experience =
  | "classic"
  | "store-3d"
  | "immersive"
  | "beauty"
  | "real-estate"
  | "corporate"
  | "color-theme"
  | "drag-3d"
  | "fade-up"
  | "zoom-hero"
  | "slide-cards"
  | "parallax-forte"
  | "scroll-cinema"
  | "scroll-story"
  | "product-switcher";

type Props = {
  settings?: Record<string, unknown> | null;
  preview?: boolean;
};

type AnimationSettings = {
  enabled: boolean;
  experience: Experience;
  intensity: "subtle" | "normal" | "bold";
  duration: number;
  stagger: number;
  parallax: boolean;
  hover: boolean;
  colorFlow: boolean;
};

const DEFAULTS: AnimationSettings = {
  enabled: true,
  experience: "classic",
  intensity: "normal",
  duration: 800,
  stagger: 90,
  parallax: true,
  hover: true,
  colorFlow: false,
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function readSettings(value?: Record<string, unknown> | null): AnimationSettings {
  const source = value || {};
  const experiences: Experience[] = [
    "classic",
    "store-3d",
    "immersive",
    "beauty",
    "real-estate",
    "corporate",
    "color-theme",
    "drag-3d",
    "fade-up",
    "zoom-hero",
    "slide-cards",
    "parallax-forte",
    "scroll-cinema",
    "scroll-story",
    "product-switcher",
  ];
  const requestedExperience = String(source.experience || DEFAULTS.experience) as Experience;
  const intensity = String(source.intensity || "normal");
  return {
    enabled: source.enabled !== false,
    experience: experiences.includes(requestedExperience) ? requestedExperience : "classic",
    intensity: intensity === "subtle" || intensity === "bold" ? intensity : "normal",
    duration: clamp(Number(source.duration ?? 800) || 800, 200, 2000),
    stagger: clamp(Number(source.stagger ?? 90), 0, 400),
    parallax: requestedExperience === "classic" ? false : source.parallax !== false,
    hover: source.hover !== false,
    colorFlow: source.colorFlow === true,
  };
}

export default function SiteAnimationRuntime({ settings, preview = false }: Props) {
  const settingsKey = JSON.stringify(settings ?? {});
  const config = useMemo(() => readSettings(settings), [settingsKey]);

  useEffect(() => {
    const root =
      document.querySelector<HTMLElement>(".site-animation-root") ||
      document.querySelector<HTMLElement>("main");
    if (!root) return;

    root.dataset.siteExperience = config.experience;
    root.dataset.sitePreview = preview ? "true" : "false";
    root.dataset.siteIntensity = config.intensity;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const active = config.enabled && !reducedMotion;
    root.dataset.siteMotion = active ? "on" : "off";

    const style = document.createElement("style");
    style.dataset.siteAnimationRuntime = "true";
    style.textContent = `
      .site-animation-root [data-site-reveal] {
        opacity: 0;
        transform: translate3d(0, 26px, 0);
        transition: opacity var(--site-duration, 800ms) cubic-bezier(.2,.7,.2,1), transform var(--site-duration, 800ms) cubic-bezier(.2,.7,.2,1);
        transition-delay: var(--site-delay, 0ms);
        will-change: opacity, transform;
      }
      .site-animation-root [data-site-reveal].is-site-visible { opacity: 1; transform: none; }
      .site-animation-root [data-site-hover] { transition: transform 450ms ease, box-shadow 450ms ease; }
      .site-animation-root[data-site-motion="on"] [data-site-hover]:hover {
        transform: translateY(-8px) scale(1.015);
        box-shadow: 0 24px 60px rgba(0,0,0,.16);
      }
      /* 6 ANTIGAS */
      .site-animation-root[data-site-experience="store-3d"] [data-site-depth] { perspective: 1100px; }
      .site-animation-root[data-site-experience="store-3d"] [data-site-depth] img { transition: transform 900ms ease; }
      .site-animation-root[data-site-experience="store-3d"] [data-site-depth]:hover img { transform: translateZ(45px) scale(1.07); }
      .site-animation-root[data-site-experience="immersive"] [data-site-scene],
      .site-animation-root[data-site-experience="real-estate"] [data-site-scene] { overflow: hidden; isolation: isolate; }
      .site-animation-root[data-site-experience="immersive"] [data-site-scene] img,
      .site-animation-root[data-site-experience="real-estate"] [data-site-scene] img { transition: transform 1400ms ease; }
      .site-animation-root[data-site-experience="immersive"] [data-site-scene].is-site-visible img { transform: scale(1.045); }
      .site-animation-root[data-site-experience="real-estate"] [data-site-scene].is-site-visible img { transform: scale(1); }
      .site-animation-root[data-site-experience="beauty"] [data-site-reveal] { transform: translateY(18px) scale(.98); filter: blur(2px); }
      .site-animation-root[data-site-experience="beauty"] [data-site-reveal].is-site-visible { filter: blur(0); }
      .site-animation-root[data-site-experience="corporate"] [data-site-reveal] { transform: translateY(10px); }
      /* 6 NOVAS */
      .site-animation-root[data-site-experience="color-theme"] [data-site-reveal] { transition: background-color 600ms ease, color 600ms ease, opacity 800ms ease, transform 800ms ease; }
      .site-animation-root[data-site-experience="drag-3d"] [data-site-depth] { perspective: 1200px; cursor: grab; }
      .site-animation-root[data-site-experience="drag-3d"] [data-site-depth]:active { cursor: grabbing; }
      .site-animation-root[data-site-experience="drag-3d"] [data-site-depth] img { transition: transform 500ms ease; }
      .site-animation-root[data-site-experience="drag-3d"] [data-site-depth]:hover img { transform: rotateY(12deg) rotateX(4deg) scale(1.06); }
      .site-animation-root[data-site-experience="fade-up"] [data-site-reveal] { transform: translateY(40px); }
      .site-animation-root[data-site-experience="fade-up"] [data-site-reveal].is-site-visible { transform: none; }
      .site-animation-root[data-site-experience="zoom-hero"] [data-site-scene] { overflow: hidden; }
      .site-animation-root[data-site-experience="zoom-hero"] [data-site-scene] img { transition: transform 1600ms ease; transform: scale(1.25); }
      .site-animation-root[data-site-experience="zoom-hero"] [data-site-scene].is-site-visible img { transform: scale(1.02); }
      .site-animation-root[data-site-experience="slide-cards"] [data-site-reveal] { transform: translateX(-60px); opacity: 0; }
      .site-animation-root[data-site-experience="slide-cards"] [data-site-reveal].is-site-visible { transform: none; opacity: 1; }
      .site-animation-root[data-site-experience="parallax-forte"] [data-site-scene] { overflow: hidden; }
      .site-animation-root[data-site-experience="parallax-forte"] [data-site-scene] img { transition: transform 800ms ease; transform: scale(1.2); }
      .site-animation-root[data-site-intensity="subtle"] [data-site-reveal] { transform: translateY(12px); }
      .site-animation-root[data-site-intensity="bold"] [data-site-reveal] { transform: translateY(48px); }
      /* SCROLL STORY / SCROLL CINEMA: títulos que sobem + barra de progresso */
      .site-animation-root:is([data-site-experience="scroll-story"],[data-site-experience="scroll-cinema"]) [data-site-reveal] { transform: translate3d(0, 64px, 0); }
      .site-animation-root:is([data-site-experience="scroll-story"],[data-site-experience="scroll-cinema"]) [data-site-reveal].is-site-visible { transform: none; opacity: 1; }
      .site-animation-root:is([data-site-experience="scroll-story"],[data-site-experience="scroll-cinema"]) :is(h1,h2)[data-site-reveal] { transform: translate3d(0, 90px, 0) scale(.98); transition-duration: calc(var(--site-duration, 800ms) * 1.4); }
      .site-animation-root:is([data-site-experience="scroll-story"],[data-site-experience="scroll-cinema"]) :is(h1,h2)[data-site-reveal].is-site-visible { transform: none; }
      .marka-story-progress { position: fixed; top: 0; left: 0; right: 0; height: 3px; z-index: 120; background: var(--marka-primary, #B99A75); transform-origin: 0 50%; transform: scaleX(0); pointer-events: none; }
      /* Paleta flutuante da color-theme */
      .marka-color-palette { position: fixed; bottom: 88px; right: 16px; z-index: 90; display: flex; gap: 8px; background: rgba(255,255,255,.92); backdrop-filter: blur(8px); padding: 8px; border-radius: 999px; box-shadow: 0 10px 30px rgba(0,0,0,.18); }
      .marka-color-palette button { width: 28px; height: 28px; border-radius: 999px; border: 2px solid white; box-shadow: 0 2px 8px rgba(0,0,0,.2); cursor: pointer; }
      @media (prefers-reduced-motion: reduce) {
        .site-animation-root *, .site-animation-root *::before, .site-animation-root *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; scroll-behavior: auto !important; }
        .site-animation-root [data-site-reveal] { opacity: 1 !important; transform: none !important; }
      }
    `;
    document.head.appendChild(style);
    root.style.setProperty("--site-duration", `${config.duration}ms`);

    const targets = Array.from(root.querySelectorAll<HTMLElement>("[data-site-reveal], main > section, .site-section"));
    targets.forEach((element, index) => {
      element.setAttribute("data-site-reveal", "true");
      element.style.setProperty("--site-delay", `${(index % 5) * config.stagger}ms`);
      if (config.experience === "store-3d" || config.experience === "drag-3d") element.setAttribute("data-site-depth", "true");
      if (["immersive", "real-estate", "zoom-hero", "parallax-forte"].includes(config.experience)) element.setAttribute("data-site-scene", "true");
      if (config.hover && element.matches("article, .group, [data-card], a")) element.setAttribute("data-site-hover", "true");
    });

    // A1 - color-theme: paleta flutuante que muda as cores do site
    let paletteEl: HTMLDivElement | null = null;
    if (active && config.experience === "color-theme") {
      paletteEl = document.createElement("div");
      paletteEl.className = "marka-color-palette";
      const palettes = [
        ["#183D32", "#E8B04A"], ["#633B55", "#D8A6B8"], ["#173B67", "#F2A900"], ["#111111", "#D94343"], ["#087F8C", "#75C9B7"],
      ];
      palettes.forEach(([p, s]) => {
        const b = document.createElement("button");
        b.style.background = `linear-gradient(135deg, ${p} 50%, ${s} 50%)`;
        b.onclick = () => {
          document.documentElement.style.setProperty("--marka-primary", p);
          document.documentElement.style.setProperty("--marka-secondary", s);
          root.style.setProperty("--marka-primary", p);
        };
        paletteEl!.appendChild(b);
      });
      document.body.appendChild(paletteEl);
    }

    let observer: IntersectionObserver | null = null;
    if (active && "IntersectionObserver" in window) {
      observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) { entry.target.classList.add("is-site-visible"); observer?.unobserve(entry.target); }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });
      targets.forEach((element) => observer?.observe(element));
    } else {
      targets.forEach((element) => element.classList.add("is-site-visible"));
    }

    let frame = 0;
    const onScroll = () => {
      if (!active || !config.parallax || !["immersive", "real-estate", "parallax-forte", "zoom-hero"].includes(config.experience)) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const viewport = window.innerHeight || 1;
        root.querySelectorAll<HTMLElement>("[data-site-scene]").forEach((scene) => {
          const rect = scene.getBoundingClientRect();
          if (rect.bottom < 0 || rect.top > viewport) return;
          const progress = (viewport - rect.top) / (viewport + rect.height);
          const distance = config.experience === "parallax-forte" ? 60 : config.intensity === "bold" ? 34 : config.intensity === "subtle" ? 10 : 20;
          const movement = (progress - 0.5) * distance;
          scene.style.setProperty("--site-parallax-y", `${movement}px`);
          const image = scene.querySelector<HTMLElement>("img");
          if (image) image.style.translate = `0 ${(-movement * 0.35).toFixed(1)}px`;
        });
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      observer?.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      style.remove();
      paletteEl?.remove();
      targets.forEach((element) => {
        element.classList.remove("is-site-visible");
        element.style.removeProperty("--site-delay");
        element.removeAttribute("data-site-reveal");
        element.removeAttribute("data-site-depth");
        element.removeAttribute("data-site-scene");
        element.removeAttribute("data-site-hover");
        element.querySelectorAll<HTMLElement>("img").forEach((img) => img.style.removeProperty("translate"));
      });
      root.style.removeProperty("--site-duration");
      // NÃO apagar dataset aqui - senão volta a classic entre renders
    };
  }, [config, preview]);

  // SCROLL STORY / CINEMA: títulos que sobem em todas as páginas + barra de progresso
  useEffect(() => {
    if (config.experience !== "scroll-story" && config.experience !== "scroll-cinema") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!config.enabled || reduced) return;
    const root =
      document.querySelector<HTMLElement>(".site-animation-root") ||
      document.querySelector<HTMLElement>("main");
    if (!root) return;

    const bar = document.createElement("div");
    bar.className = "marka-story-progress";
    document.body.appendChild(bar);

    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("is-site-visible"); io.unobserve(e.target); }
      }),
      { threshold: 0.15 }
    );

    // Também apanha o conteúdo que só aparece depois de carregar
    const scan = () => {
      root.querySelectorAll<HTMLElement>("h1, h2").forEach((el) => {
        if (el.dataset.storyDone) return;
        el.dataset.storyDone = "true";
        el.setAttribute("data-site-reveal", "true");
        io.observe(el);
      });
    };
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(root, { childList: true, subtree: true });

    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      mo.disconnect();
      io.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      bar.remove();
      root.querySelectorAll<HTMLElement>("[data-story-done]").forEach((el) => {
        el.removeAttribute("data-story-done");
        el.removeAttribute("data-site-reveal");
        el.classList.remove("is-site-visible");
      });
    };
  }, [config]);

  // MUDANÇA DE COR ENTRE SECÇÕES (só quando o Super Admin ativa)
  useEffect(() => {
    if (!config.colorFlow || !config.enabled) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root =
      document.querySelector<HTMLElement>(".site-animation-root") ||
      document.querySelector<HTMLElement>("main");
    if (!root) return;

    type RGBA = [number, number, number, number];
    const parse = (value: string): RGBA | null => {
      const m = value.match(/rgba?\(([^)]+)\)/);
      if (!m) return null;
      const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
      if (p.length < 3 || p.some((n) => Number.isNaN(n))) return null;
      return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
    };
    const lum = (r: number, g: number, b: number) => {
      const f = (v: number) => {
        const x = v / 255;
        return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
      };
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    const contrast = (a: number[], b: number[]) => {
      const l1 = lum(a[0], a[1], a[2]);
      const l2 = lum(b[0], b[1], b[2]);
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    };
    const hexToRgb = (hex: string): [number, number, number] | null => {
      const h = hex.trim().replace("#", "");
      const f = h.length === 3 ? h.split("").map((x) => x + x).join("") : h;
      if (!/^[0-9a-fA-F]{6}$/.test(f)) return null;
      return [parseInt(f.slice(0, 2), 16), parseInt(f.slice(2, 4), 16), parseInt(f.slice(4, 6), 16)];
    };
    // versão muito escura da cor principal do negócio
    const darken = ([r0, g0, b0]: [number, number, number]): [number, number, number] => {
      const r = r0 / 255, g = g0 / 255, b = b0 / 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      let h = 0, s = 0;
      const l = (max + min) / 2;
      if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
        else if (max === g) h = (b - r) / d + 2;
        else h = (r - g) / d + 4;
        h /= 6;
      }
      const L = 0.11;
      const S = Math.min(0.55, Math.max(0.2, s));
      const q = L * (1 + S);
      const p = 2 * L - q;
      const channel = (t0: number) => {
        let t = t0;
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1 / 6) return p + (q - p) * 6 * t;
        if (t < 1 / 2) return q;
        if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
        return p;
      };
      return [
        Math.round(channel(h + 1 / 3) * 255),
        Math.round(channel(h) * 255),
        Math.round(channel(h - 1 / 3) * 255),
      ];
    };

    const primaryRgb: [number, number, number] =
      hexToRgb(getComputedStyle(root).getPropertyValue("--site-primary")) || [81, 38, 56];
    const dark = darken(primaryRgb);
    root.style.setProperty("--tone-dark-bg", `rgb(${dark.join(",")})`);
    root.style.setProperty("--tone-fg", "#F4EEE6");
    root.style.setProperty("--tone-fg-soft", "rgba(244,238,230,.8)");

    const style = document.createElement("style");
    style.dataset.siteToneRuntime = "true";
    style.textContent = `
      .site-animation-root .tone-section { transition: opacity var(--site-duration, 800ms) cubic-bezier(.2,.7,.2,1), transform var(--site-duration, 800ms) cubic-bezier(.2,.7,.2,1), background-color 900ms ease; }
      .site-animation-root .tone-section.tone-on { background-color: var(--tone-dark-bg) !important; }
      .site-animation-root .tone-section .tone-fg { transition: color 900ms ease; }
      .site-animation-root .tone-section.tone-on .tone-fg { color: var(--tone-fg-soft) !important; }
      .site-animation-root .tone-section.tone-on .tone-fg-head { color: var(--tone-fg) !important; }
    `;
    document.head.appendChild(style);

    const TAGS = new Set(["H1","H2","H3","H4","H5","H6","P","LI","SPAN","SMALL","LABEL","BLOCKQUOTE","DT","DD","FIGCAPTION","A","STRONG","EM","B"]);
    const isText = (el: HTMLElement) =>
      TAGS.has(el.tagName) ||
      (el.tagName === "DIV" && Array.from(el.childNodes).some((n) => n.nodeType === 3 && (n.textContent || "").trim().length > 0));

    const opaqueCache = new Map<Element, boolean>();
    const hasOwnBg = (el: Element) => {
      const cached = opaqueCache.get(el);
      if (cached !== undefined) return cached;
      const cs = getComputedStyle(el);
      const c = parse(cs.backgroundColor);
      const result = Boolean((c && c[3] > 0.5) || (cs.backgroundImage && cs.backgroundImage !== "none"));
      opaqueCache.set(el, result);
      return result;
    };

    // Marca só o texto que está directamente sobre o fundo da secção (não o que está em cartões ou botões)
    const classify = (section: HTMLElement) => {
      section.querySelectorAll<HTMLElement>("*").forEach((el) => {
        if (el.dataset.toneChecked === "1" || !isText(el)) return;
        el.dataset.toneChecked = "1";
        let node: HTMLElement | null = el;
        while (node && node !== section) {
          if (hasOwnBg(node)) return;
          node = node.parentElement;
        }
        const own = el.style.color ? parse(getComputedStyle(el).color) : null;
        if (own && contrast(own, dark) >= 3) return;
        el.classList.add("tone-fg");
        if (/^H[1-6]$/.test(el.tagName)) el.classList.add("tone-fg-head");
      });
    };

    const eligible = (s: HTMLElement, index: number) => {
      if (index === 0) return false; // a 1.ª secção (herói) nunca muda
      if (s.offsetHeight > window.innerHeight * 1.8) return false; // heróis longos / sticky
      const cs = getComputedStyle(s);
      if (cs.backgroundImage && cs.backgroundImage !== "none") return false;
      const bg = parse(cs.backgroundColor);
      if (bg && bg[3] > 0.9 && lum(bg[0], bg[1], bg[2]) < 0.12) return false; // já é escura
      if (s.querySelector("canvas, video, iframe")) return false;
      for (const img of Array.from(s.querySelectorAll("img"))) {
        if (getComputedStyle(img).position === "absolute") return false; // foto de fundo
      }
      return true;
    };

    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => (e.target as HTMLElement).classList.toggle("tone-on", e.isIntersecting)),
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );

    const scan = () => {
      Array.from(root.querySelectorAll<HTMLElement>("main > section")).forEach((s, i) => {
        if (s.dataset.toneReady === "1") {
          if (s.classList.contains("tone-section")) classify(s);
          return;
        }
        s.dataset.toneReady = "1";
        if (!eligible(s, i)) return;
        s.classList.add("tone-section");
        io.observe(s);
        classify(s);
      });
    };

    scan();
    let timer = 0;
    const mo = new MutationObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(scan, 250);
    });
    mo.observe(root, { childList: true, subtree: true });

    return () => {
      window.clearTimeout(timer);
      mo.disconnect();
      io.disconnect();
      style.remove();
      root.style.removeProperty("--tone-dark-bg");
      root.style.removeProperty("--tone-fg");
      root.style.removeProperty("--tone-fg-soft");
      root.querySelectorAll<HTMLElement>(".tone-section").forEach((el) => {
        el.classList.remove("tone-section", "tone-on");
        delete el.dataset.toneReady;
      });
      root.querySelectorAll<HTMLElement>("[data-tone-checked]").forEach((el) => {
        el.classList.remove("tone-fg", "tone-fg-head");
        delete el.dataset.toneChecked;
      });
    };
  }, [config]);

    // BASE PARA TODOS OS NEGÓCIOS: fotos da galeria e títulos das páginas
  useEffect(() => {
    if (!config.enabled) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root =
      document.querySelector<HTMLElement>(".site-animation-root") ||
      document.querySelector<HTMLElement>("main");
    if (!root) return;
    // no Scroll Story/Cinema os títulos já têm a sua própria animação
    const storyOn = config.experience === "scroll-story" || config.experience === "scroll-cinema";

    const style = document.createElement("style");
    style.dataset.siteBaseMotion = "true";
    style.textContent = `
      .site-animation-root [data-gallery-item] { opacity: 0; transform: translate3d(0, 46px, 0) scale(.94) rotate(var(--tilt, 1.2deg)); transition: opacity 800ms cubic-bezier(.2,.7,.2,1), transform 900ms cubic-bezier(.2,.7,.2,1), box-shadow 400ms ease; transition-delay: calc(var(--i, 0) * 90ms); }
      .site-animation-root [data-gallery-item]:nth-child(even) { --tilt: -1.2deg; }
      .site-animation-root [data-gallery-item].is-photo-visible { opacity: 1; transform: none; }
      .site-animation-root [data-gallery-item].is-photo-visible:hover { transform: translate3d(0, -8px, 0); box-shadow: 0 24px 50px rgba(0,0,0,.18); transition-delay: 0ms; }
      .site-animation-root [data-gallery-item] img { transition: transform 900ms cubic-bezier(.2,.7,.2,1); }
      .site-animation-root [data-gallery-item].is-photo-visible:hover img { transform: scale(1.06); }
      @keyframes markaTitleIn { from { opacity: 0; transform: translate3d(0, 40px, 0) scale(.98); } to { opacity: 1; transform: none; } }
      @keyframes markaBarIn { from { transform: scaleX(0); } to { transform: scaleX(1); } }
      .site-animation-root h1.marka-title { opacity: 0; }
      .site-animation-root h1.marka-title.marka-title-in { animation: markaTitleIn 1100ms cubic-bezier(.2,.7,.2,1) both; }
      .site-animation-root h1.marka-title-in ~ .w-24.h-1 { transform-origin: center; animation: markaBarIn 900ms cubic-bezier(.2,.7,.2,1) .35s both; }
    `;
    document.head.appendChild(style);

    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const el = e.target as HTMLElement;
          if (el.matches("[data-gallery-item]")) el.classList.add("is-photo-visible");
          else el.classList.add("marka-title-in");
          io.unobserve(el);
        }),
      { threshold: 0.12 }
    );

    const scan = () => {
      root.querySelectorAll<HTMLElement>("[data-gallery-item]").forEach((el) => {
        if (el.dataset.baseDone) return;
        el.dataset.baseDone = "1";
        io.observe(el);
      });
      if (storyOn) return;
      root.querySelectorAll<HTMLElement>("h1").forEach((el) => {
        if (el.dataset.baseDone || el.hasAttribute("data-site-reveal")) return;
        el.dataset.baseDone = "1";
        el.classList.add("marka-title");
        io.observe(el);
      });
    };
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(root, { childList: true, subtree: true });

    return () => {
      mo.disconnect();
      io.disconnect();
      style.remove();
      root.querySelectorAll<HTMLElement>("[data-base-done]").forEach((el) => {
        el.classList.remove("marka-title", "marka-title-in", "is-photo-visible");
        delete el.dataset.baseDone;
      });
    };
  }, [config]);

  return null;
}