import { Outlet, useParams, Link } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "../../lib/api";
import SiteAnimationRuntime from "./motion/SiteAnimationRuntime";
import { BUSINESS_TYPES, resolveType } from "../../lib/businessTypes";
import FloatingActions from "./FloatingActions";

type Action = { label: string; href?: string; tel?: boolean; style: "light" | "primary" | "dark" };

// Botões de destaque do cabeçalho, por tipo de negócio
const ACTIONS: Record<string, Action[]> = {
  restaurante: [
    { label: "Cardápio Digital", href: "cardapio", style: "light" },
    { label: "Reservar Mesa", href: "reservas", style: "primary" },
    { label: "Takeaway", href: "takeaway", style: "dark" },
  ],
  salao: [{ label: "Marcar Atendimento", href: "reservas", style: "primary" }],
  tatuador: [{ label: "Pedir Orçamento", href: "reservas", style: "primary" }],
  clinica: [
    { label: "Ligar", tel: true, style: "light" },
    { label: "Marcar Consulta", href: "reservas", style: "primary" },
  ],
  boutique: [{ label: "Encomendar", href: "reservas", style: "primary" }],
  ortodontia: [
    { label: "Ligar", tel: true, style: "light" },
    { label: "Pedir Avaliação", href: "reservas", style: "primary" },
  ],
};

// Estas páginas aparecem como botões, por isso não repetem no menu do centro
const BUTTON_PAGES = ["reservas", "cardapio", "takeaway"];

const cleanHref = (h: string) => String(h || "").replace(/^[/#]+/, "").replace(/\/+$/, "");

export default function GlobalSiteLayout() {
  const { slug } = useParams();
  const [theme, setTheme] = useState<any>({});
  const [business, setBusiness] = useState<any>({});
  const [loaded, setLoaded] = useState(false);
  const [content, setContent] = useState<any>({});
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!slug) return;
    apiFetch<any>("/api/v1/business/info", { skipAuth: true, tenant: slug })
      .then((b) => {
        setBusiness(b || {});
        setTheme(b?.theme || b || {});
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
    apiFetch<any>("/api/v1/site-content", { skipAuth: true, tenant: slug })
      .then((r) => {
        const c =
          r?.content?.animations ? r.content :
          r?.published?.content ? r.published.content :
          r?.data?.content ? r.data.content :
          r?.data ? r.data :
          r?.published ? r.published :
          r?.content ? r.content :
          r || {};
        setContent(c);
      })
      .catch(() => {});
  }, [slug]);

  const animFromContent: any = content?.animations || content?.animation || {};
  const animFromTheme: any = theme?.animation || theme?.animations || {};

  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
    const NEW_EXP = ["scroll-cinema", "scroll-story", "product-switcher"];
  const pickedExp = NEW_EXP.includes(animFromTheme.experience)
    ? animFromTheme.experience
    : (animFromContent.experience || animFromTheme.experience || "classic");
  const experience = isMobile ? "classic" : pickedExp;
  const intensity = animFromContent.intensity || animFromTheme.intensity || "normal";
  const enabled = isMobile ? false : (animFromContent.enabled ?? animFromTheme.enabled ?? true);
  const duration = animFromContent.duration || animFromTheme.duration || 800;
  const stagger = animFromContent.stagger || animFromTheme.stagger || 90;
  const parallax = isMobile ? false : (animFromContent.parallax ?? animFromTheme.parallax ?? true);
  const hover = animFromContent.hover ?? animFromTheme.hover ?? true;
    const colorFlow = isMobile ? false : Boolean(animFromTheme.colorFlow ?? animFromContent.colorFlow ?? false);

    const settings = useMemo(
    () => ({ experience, intensity, enabled, duration, stagger, parallax, hover, colorFlow }),
    [experience, intensity, enabled, duration, stagger, parallax, hover, colorFlow]
  );

  // Só decide o tipo depois de a API responder, para não piscar botões errados
  const type: string | null = loaded ? resolveType(business) : null;
  const cfg: any = type ? (BUSINESS_TYPES as any)[type] : null;
  const rawMenu: any[] = cfg && Array.isArray(cfg.menu) ? cfg.menu : [];
  const menu = rawMenu.filter((m: any) => !BUTTON_PAGES.includes(cleanHref(m.href).toLowerCase()));
  const actions: Action[] = type ? ACTIONS[type] || [] : [];

  const primary = theme?.primaryColor || theme?.primary || business?.primaryColor || "#6B1020";
  const businessName = business?.name || theme?.name || "Alive";
  const phone = business?.phone || business?.whatsapp || "244923000000";
  const phoneDigits = String(phone).replace(/\D/g, "");
  const telHref = `tel:+${phoneDigits.startsWith("244") ? phoneDigits : "244" + phoneDigits}`;

  const hrefOf = (h: string) => {
    const clean = cleanHref(h);
    return clean ? `/${slug}/${clean}` : `/${slug}`;
  };

  const actionClass = (s: Action["style"]) =>
    s === "light" ? "bg-white text-[#1a1412] border border-[#EDE6DF]" : "text-white";
  const actionStyle = (s: Action["style"]) =>
    s === "primary" ? { background: primary } : s === "dark" ? { background: "#1A1412" } : undefined;
  const mobileClass = (s: Action["style"]) =>
    `block text-center px-4 py-3 rounded-xl font-bold ${s === "light" ? "bg-white text-black border border-[#EDE6DF]" : "text-white"}`;

  return (
        <div className="site-animation-root" style={{ "--site-primary": primary } as any}>
      <SiteAnimationRuntime settings={settings} />

      {/* EM BAIXO FICA SÓ O WHATSAPP */}
      <FloatingActions phone={phone} primary={primary} />

      <Outlet />
    </div>
  );
}