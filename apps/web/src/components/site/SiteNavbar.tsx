import { Link } from "react-router-dom";
import { resolveType } from "../../lib/businessTypes";

export default function SiteNavbar({ slug, business, primary, secondary }: any) {
  const bType = resolveType(business);
  const isRestaurant = bType === "restaurante";

  // Menu fixo por tipo - NUNCA muda de página para página
  const listLink = isRestaurant ? "cardapio" : bType === "boutique" ? "loja" : "servicos";
  const listTitle = isRestaurant ? "Cardápio Digital" : bType === "boutique" ? "Loja" : "Serviços";

  const links = [
    { to: `/${slug}`, label: "Início" },
    { to: `/${slug}/sobre`, label: "Sobre" },
    { to: `/${slug}/${listLink}`, label: listTitle },
    { to: `/${slug}/galeria`, label: "Galeria" },
    // Só restaurante tem Takeaway / Eventos
    ...(isRestaurant
      ? [
          { to: `/${slug}/takeaway`, label: "Takeaway" },
          { to: `/${slug}/eventos`, label: "Eventos" },
        ]
      : []),
    // Só salão / clínica / tatuador tem Marcar / Agendar
    ...(bType === "salao" || bType === "clinica" || bType === "tatuador" || bType === "ortodontia"
      ? [{ to: `/${slug}/marcar`, label: "Marcar" }]
      : []),
    { to: `/${slug}/contactos`, label: "Contactos" },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#1a1412]/95 backdrop-blur text-white">
      <div className="container mx-auto max-w-6xl px-6 h-[72px] flex items-center justify-between">
        <Link to={`/${slug}`} className="font-serif text-xl font-bold truncate">
          {business?.name}
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm font-bold uppercase tracking-widest">
          {links.map((l) => (
            <Link key={l.to} to={l.to} className="hover:text-white/70 transition">
              {l.label}
            </Link>
          ))}
        </nav>
        <Link
          to={`/${slug}/contactos`}
          className="px-5 py-2.5 rounded-full font-bold text-sm uppercase tracking-widest text-black"
          style={{ background: secondary || primary }}
        >
          Conectar
        </Link>
      </div>
      {/* Mobile - mesmo menu, sem mudar */}
      <nav className="md:hidden flex gap-4 overflow-x-auto px-6 pb-3 text-xs font-bold uppercase tracking-widest whitespace-nowrap">
        {links.map((l) => (
          <Link key={l.to} to={l.to} className="shrink-0">
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}