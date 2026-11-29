import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiFetch } from "../lib/api";

export default function WebsitePage() {
  const { slug = "" } = useParams();
  const [business, setBusiness] = useState<any>({});
  const [dishes, setDishes] = useState<any[]>([]);

  useEffect(() => {
    if (!slug) return;
    apiFetch<any>("/api/v1/business/info", { skipAuth: true, tenant: slug }).then((b) => setBusiness(b || {})).catch(() => {});
    apiFetch<any>("/api/v1/products", { skipAuth: true, tenant: slug }).then((p) => {
      const list = Array.isArray(p) ? p : p?.products || p?.data || [];
      setDishes(Array.isArray(list) ? list.slice(0, 6) : []);
    }).catch(() => {});
  }, [slug]);

  const primary = business?.primaryColor || "#6B1020";
  const name = business?.name || "Alive";
  const description = business?.description || "Onde a tradição encontra o sabor. Pratos feitos com carinho, no coração de Luanda.";
  const hero = business?.heroImage || business?.coverImage || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1600&auto=format&fit=crop";
  const wa = String(business?.phone || business?.whatsapp || "244923000000").replace(/\D/g, "");

  return (
    <main className="bg-[#FFFBF5] text-[#1a1412] font-sans">
      {/* HERO - sem header aqui, o header vem do GlobalSiteLayout */}
      <section className="pt-28 md:pt-32 px-4 md:px-8 max-w-6xl mx-auto">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div>
            <span className="inline-block px-3 py-1.5 rounded-full bg-[#FFF1E6] text-xs font-bold" style={{ color: primary }}>● {name} • Luanda</span>
            <h1 className="font-serif text-4xl md:text-6xl font-bold leading-[1.05] mt-4">Onde a tradição<br />encontra o <span style={{ color: primary }}>sabor.</span></h1>
            <p className="text-black/60 mt-4 leading-relaxed">{description}</p>
            <div className="flex flex-wrap gap-3 mt-6">
              <Link to={`/${slug}/cardapio`} className="px-6 py-3.5 rounded-full font-bold bg-white border border-black/10 shadow">Cardápio Digital</Link>
              <Link to={`/${slug}/reservas`} className="px-6 py-3.5 rounded-full font-bold text-white" style={{ background: primary }}>Reservar Mesa</Link>
              <Link to={`/${slug}/takeaway`} className="px-6 py-3.5 rounded-full font-bold text-white" style={{ background: "#1A1412" }}>Takeaway</Link>
            </div>
            <div className="flex gap-6 mt-8 text-sm">
              <div><p className="font-bold text-xl">4.9 ★</p><p className="text-black/50">Avaliação</p></div>
              <div><p className="font-bold text-xl">25+ min</p><p className="text-black/50">Entrega</p></div>
              <div><p className="font-bold text-xl">100%</p><p className="text-black/50">Fresco</p></div>
            </div>
          </div>
          <div className="relative">
            <img src={hero} alt={name} className="w-full h-[380px] md:h-[480px] object-cover rounded-[32px] shadow-2xl" />
            <div className="absolute -bottom-4 left-4 bg-white rounded-2xl shadow-xl px-4 py-3 flex items-center gap-3">
              <span className="w-10 h-10 rounded-full grid place-items-center text-xl" style={{ background: primary }}>🍽️</span>
              <div><p className="font-bold text-sm">Prato do dia</p><p className="text-xs text-black/50">Pergunta no WhatsApp</p></div>
              <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="ml-2 px-3 py-2 rounded-full text-white text-xs font-bold" style={{ background: "#25D366" }}>Pedir</a>
            </div>
          </div>
        </div>
      </section>

      {/* DESTAQUES DO CARDÁPIO */}
      <section className="px-4 md:px-8 max-w-6xl mx-auto mt-16 pb-16">
        <div className="flex justify-between items-end">
          <div><h2 className="font-serif text-3xl font-bold">Em destaque</h2><p className="text-black/50 text-sm mt-1">Os pratos que o pessoal mais pede.</p></div>
          <Link to={`/${slug}/cardapio`} className="font-bold text-sm shrink-0" style={{ color: primary }}>Ver tudo →</Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-6">
          {dishes.length === 0 && <p className="col-span-full bg-white rounded-2xl p-8 text-center text-black/50">Ainda sem pratos. O admin adiciona em /{slug}/admin → Cardápio Digital</p>}
          {dishes.map((d: any) => (
            <Link key={d.id} to={`/${slug}/cardapio`} className="bg-white rounded-[22px] overflow-hidden shadow-sm">
              <div className="aspect-[4/3] overflow-hidden bg-[#F1EDE8]">{d.imageUrl ? <img src={d.imageUrl} className="w-full h-full object-cover" /> : <div className="w-full h-full grid place-items-center font-serif text-4xl" style={{ color: primary }}>{d.name?.charAt(0)}</div>}</div>
              <div className="p-4"><h3 className="font-bold">{d.name}</h3><p className="text-xs text-black/50 line-clamp-2 mt-1">{d.description || "Especial da casa"}</p><p className="font-bold mt-2" style={{ color: primary }}>{Number(d.price || 0).toLocaleString()} Kz</p></div>
            </Link>
          ))}
        </div>

        {/* 3 BOTÕES TAMBÉM AQUI EM BAIXO */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-10">
          <Link to={`/${slug}/cardapio`} className="py-4 rounded-full text-center font-bold bg-white border shadow">Cardápio Digital</Link>
          <Link to={`/${slug}/reservas`} className="py-4 rounded-full text-center font-bold text-white" style={{ background: primary }}>Reservar Mesa</Link>
          <Link to={`/${slug}/takeaway`} className="py-4 rounded-full text-center font-bold text-white" style={{ background: "#1A1412" }}>Takeaway</Link>
        </div>
      </section>

      {/* CONTACTOS */}
      <footer className="bg-[#1A1412] text-white px-4 md:px-8 py-10">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between gap-6">
          <div><p className="font-serif font-bold text-2xl">{name}</p><p className="text-white/60 text-sm mt-1">{business?.address || "Luanda, Angola"}</p><p className="text-white/60 text-sm">{business?.phone || ""}</p></div>
          <div className="flex gap-3 items-start">
            <Link to={`/${slug}/cardapio`} className="px-5 py-3 rounded-full bg-white text-black font-bold text-sm">Cardápio</Link>
            <Link to={`/${slug}/reservas`} className="px-5 py-3 rounded-full font-bold text-sm text-white" style={{ background: primary }}>Reservar</Link>
            <Link to={`/${slug}/takeaway`} className="px-5 py-3 rounded-full font-bold text-sm bg-white/10 border border-white/20">Takeaway</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}