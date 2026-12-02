import { useEffect, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import SiteNavbar from "../../components/site/SiteNavbar";
import type { Business } from "./usePublicSite";
import { socialUrl, type SiteContent } from "../../lib/siteContent";
import { normalizeUrl } from "../../lib/theme";
import { resolveType } from "../../lib/businessTypes";

type Props = {
  business: Business;
  content: SiteContent;
  primary: string;
  secondary: string;
  children: ReactNode;
  title?: string;
};

export default function SiteLayout({
  business,
  content,
  primary,
  secondary,
  children,
  title,
}: Props) {
  const { slug = "" } = useParams();

  useEffect(() => {
    if (title) document.title = title;
  }, [title]);

  const type = resolveType(business as any);
  const c = content as any;
  const instaUrl = socialUrl("instagram", (c.social?.instagram || (business as any).instagram));
  const faceUrl = socialUrl("facebook", (c.social?.facebook || (business as any).facebook));

  // MENU ÚNICO - igual ao SiteNavbar, nunca muda de página para página
  // NÃO usa mais c.menu, porque era isso que fazia o salão herdar o menu do restaurante
  const isRestaurant = type === "restaurante";
  const listLink = isRestaurant ? "cardapio" : type === "boutique" ? "loja" : "servicos";
  const listTitle = isRestaurant ? "Cardápio Digital" : type === "boutique" ? "Loja" : "Serviços";

  const menu = [
    { href: "", label: "Início" },
    { href: "sobre", label: "Sobre" },
    { href: listLink, label: listTitle },
    { href: "galeria", label: "Galeria" },
    ...(isRestaurant
      ? [
          { href: "takeaway", label: "Takeaway" },
          { href: "eventos", label: "Eventos" },
        ]
      : []),
    ...(type === "salao" || type === "clinica" || type === "tatuador" || type === "ortodontia"
      ? [{ href: "marcar", label: "Marcar" }]
      : []),
    { href: "contactos", label: "Contactos" },
  ];

  const hrefOf = (h: string) => (h ? `/${slug}/${h}` : `/${slug}`);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#FAF8F6",
        color: "#1a1412",
        fontFamily: "'DM Sans', system-ui, sans-serif",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap');
        .sl-serif { font-family: 'Playfair Display', Georgia, serif; }
        .sl-wrap { width: min(1100px, calc(100% - 2rem)); margin-inline: auto; }
        .sl-btn {
          display: inline-flex; align-items: center; justify-content: center;
          padding: 12px 22px; font-size: 11px; letter-spacing: 0.12em;
          text-transform: uppercase; font-weight: 600; text-decoration: none;
          border: none; cursor: pointer; transition: transform .2s, filter .2s;
        }
        .sl-btn:hover { transform: translateY(-2px); filter: brightness(1.05); }
        .sl-card { transition: transform .3s, box-shadow .3s; }
        .sl-card:hover { box-shadow: 0 16px 32px -12px rgba(0,0,0,.12); }
      `}</style>

      {/* MENU ÚNICO - o mesmo do WebsitePage */}
      <SiteNavbar slug={slug} business={business} primary={primary} secondary={secondary} />

      <main style={{ paddingTop: 72 }}>{children}</main>

      <footer style={{ background: "#141010", color: "#a89f98", padding: "48px 0 28px", marginTop: 40 }}>
        <div
          className="sl-wrap"
          style={{
            display: "grid",
            gap: 28,
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          }}
        >
          <div>
            <div className="sl-serif" style={{ color: "#fff", fontSize: 18, marginBottom: 10 }}>
              {business.name}
            </div>
            <p style={{ fontSize: 13, lineHeight: 1.6, margin: 0 }}>
              {c.contactIntro || "Estamos disponíveis para si."}
            </p>
          </div>
          <div>
            <div style={{ color: "#fff", fontSize: 12, letterSpacing: ".12em", textTransform: "uppercase", marginBottom: 12, fontWeight: 600 }}>
              Navegação
            </div>
            {menu.slice(0, 6).map((m: any) => (
              <div key={m.href + m.label} style={{ marginBottom: 8 }}>
                <Link to={hrefOf(m.href)} style={{ color: "#a89f98", textDecoration: "none", fontSize: 13 }}>
                  {m.label}
                </Link>
              </div>
            ))}
          </div>
          <div>
            <div style={{ color: "#fff", fontSize: 12, letterSpacing: ".12em", textTransform: "uppercase", marginBottom: 12, fontWeight: 600 }}>
              Contactos
            </div>
            {business.phone && <p style={{ margin: "0 0 6px", fontSize: 13 }}>{business.phone}</p>}
            {business.address && <p style={{ margin: "0 0 6px", fontSize: 13 }}>{business.address}</p>}
            {business.mapsUrl && (
              <a href={normalizeUrl(business.mapsUrl)} target="_blank" rel="noreferrer" style={{ color: secondary, fontSize: 13 }}>
                Ver no mapa
              </a>
            )}
                        {instaUrl && <a href={instaUrl} target="_blank" rel="noopener noreferrer" style={{ color: secondary, fontSize: 13, display: "block", marginTop: 6 }}>Instagram</a>}
            {faceUrl && <a href={faceUrl} target="_blank" rel="noopener noreferrer" style={{ color: secondary, fontSize: 13, display: "block", marginTop: 6 }}>Facebook</a>}
          </div>
          <div>
            <div style={{ color: "#fff", fontSize: 12, letterSpacing: ".12em", textTransform: "uppercase", marginBottom: 12, fontWeight: 600 }}>
              Legal
            </div>
            <div style={{ marginBottom: 8 }}>
              <Link to={`/${slug}/privacidade`} style={{ color: "#a89f98", textDecoration: "none", fontSize: 13 }}>
                Privacidade
              </Link>
            </div>
            <div>
              <Link to={`/${slug}/termos`} style={{ color: "#a89f98", textDecoration: "none", fontSize: 13 }}>
                Termos de uso
              </Link>
            </div>
          </div>
        </div>
        <div className="sl-wrap" style={{ marginTop: 32, paddingTop: 20, borderTop: "1px solid #2a2422", fontSize: 12, textAlign: "center" }}>
          © {new Date().getFullYear()} {business.name}. Todos os direitos reservados.
        </div>
      </footer>
    </div>
  );
}

export function PageHero({
  kicker,
  title,
  subtitle,
  primary,
}: {
  kicker?: string;
  title: string;
  subtitle?: string;
  primary: string;
}) {
  return (
    <section
      style={{
        background: `linear-gradient(135deg, ${primary} 0%, #1a1214 100%)`,
        color: "#fff",
        padding: "72px 0 64px",
      }}
    >
      <div className="sl-wrap" style={{ maxWidth: 720 }}>
        {kicker && (
          <p style={{ fontSize: 10, letterSpacing: "0.22em", textTransform: "uppercase", opacity: 0.7, fontWeight: 600, margin: "0 0 12px" }}>
            {kicker}
          </p>
        )}
        <h1 className="sl-serif" style={{ fontSize: "clamp(2rem, 5vw, 3rem)", lineHeight: 1.1, margin: 0 }}>
          {title}
        </h1>
        {subtitle && (
          <p style={{ margin: "16px 0 0", opacity: 0.8, lineHeight: 1.65, fontSize: 16 }}>
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}