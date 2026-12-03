import { Outlet, useParams, Link } from "react-router-dom";
import { Suspense, useEffect, useMemo, useState } from "react";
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

      <header className="fixed top-0 left-0 right-0 z-[90]">
        <div className="mx-3 md:mx-6 mt-3">
          <div className="bg-white md:bg-white/95 md:backdrop-blur-md shadow-xl rounded-2xl px-4 py-3 flex items-center justify-between gap-3 border border-black/5">

            {/* LOGO */}
            <Link to={`/${slug}`} className="font-serif font-bold text-xl shrink-0" style={{ color: primary }}>
              {businessName}
            </Link>

            {/* MENU CENTRO - muda conforme o tipo de negócio */}
            <nav className="hidden lg:flex items-center gap-1 bg-[#F8F4EF] rounded-full p-1">
              {menu.map((m: any) => (
                <Link
                  key={String(m.href) + String(m.label)}
                  to={hrefOf(m.href)}
                  className={`${menu.length > 6 ? "px-2.5" : "px-3"} py-2 rounded-full text-[13px] font-bold hover:bg-white hover:shadow transition whitespace-nowrap`}
                >
                  {m.label}
                </Link>
              ))}
            </nav>

            {/* BOTÕES DE DESTAQUE - mudam conforme o tipo de negócio */}
            <div className="hidden md:flex items-center gap-2 shrink-0">
              {actions.map((a) => {
                const cls = `px-4 py-2.5 rounded-full text-[13px] font-bold shadow-sm hover:-translate-y-0.5 transition whitespace-nowrap ${actionClass(a.style)}`;
                return a.tel ? (
                  <a key={a.label} href={telHref} className={cls} style={actionStyle(a.style)}>{a.label}</a>
                ) : (
                  <Link key={a.label} to={hrefOf(a.href || "")} className={cls} style={actionStyle(a.style)}>{a.label}</Link>
                );
              })}
            </div>

            {/* BOTÃO MOBILE */}
            <button
              onClick={() => setOpen(!open)}
              className="md:hidden w-11 h-11 rounded-full bg-black text-white text-xl leading-none shrink-0"
              aria-label="Menu"
            >
              ⋯
            </button>
          </div>

          {/* MENU MOBILE */}
          {open && (
            <div className="md:hidden mt-2 bg-white rounded-2xl shadow-2xl p-3">
              <div className="grid grid-cols-1 gap-2 mb-3">
                {actions.map((a) =>
                  a.tel ? (
                    <a key={a.label} href={telHref} onClick={() => setOpen(false)} className={mobileClass(a.style)} style={actionStyle(a.style)}>
                      {a.label}
                    </a>
                  ) : (
                    <Link key={a.label} to={hrefOf(a.href || "")} onClick={() => setOpen(false)} className={mobileClass(a.style)} style={actionStyle(a.style)}>
                      {a.label}
                    </Link>
                  )
                )}
              </div>
              {menu.map((m: any) => (
                <Link
                  key={String(m.href) + String(m.label)}
                  to={hrefOf(m.href)}
                  onClick={() => setOpen(false)}
                  className="block px-4 py-3 rounded-xl font-bold text-[15px] hover:bg-[#F8F4EF]"
                >
                  {m.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* EM BAIXO FICA SÓ O WHATSAPP */}
      <FloatingActions phone={phone} primary={primary} />

           <Suspense fallback={<div style={{ minHeight: "60vh" }} />}>
        <Outlet />
      </Suspense>
    </div>
  );
}