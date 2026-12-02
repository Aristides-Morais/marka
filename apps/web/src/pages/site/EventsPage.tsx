import { usePublicSite } from "./usePublicSite";
import PhotoEffect from "../../components/site/PhotoEffect";
import { BUSINESS_TYPES, resolveType } from "../../lib/businessTypes";

type EventItem = { title: string; date?: string; desc?: string; image?: string };

const ALIVE_EVENTS: EventItem[] = [
  { title: "Noite de Fado ao Vivo", date: "Todas as Sextas", desc: "Junte-se a nós para uma noite mágica com música ao vivo e um menu especial de tapas.", image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80" },
  { title: "Almoço Executivo", date: "Segunda a Sexta, 12h-15h", desc: "Menu completo com entrada, prato principal e bebida por apenas 8.500 Kz.", image: "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=800&q=80" },
];

export default function EventsPage() {
  const { business, content, loading, primary, secondary } = usePublicSite();

  if (loading) return <div className="min-h-screen grid place-items-center bg-[#F8F4EF]">A carregar...</div>;
  if (!business) return <div className="min-h-screen grid place-items-center bg-[#F8F4EF]">Negócio não encontrado.</div>;

  const isAlive = String(business.name || "").toLowerCase().includes("alive");
  const accent = isAlive && !business.primaryColor ? "#6B1020" : primary;
  const accent2 = isAlive && !business.secondaryColor ? "#9A7634" : secondary;

  const cfg = BUSINESS_TYPES[resolveType(business)];
  const menuLabel = cfg.menu.find((m) => m.href.replace(/^[/#]+/, "") === "eventos")?.label;
  const title = isAlive ? "Eventos & Promoções" : menuLabel || "Novidades";
  const kicker = isAlive || resolveType(business) === "restaurante" ? "Agenda" : "Em destaque";

  const saved: EventItem[] = Array.isArray((content as any).events) ? ((content as any).events as EventItem[]) : [];
  const events: EventItem[] = saved.length > 0 ? saved : isAlive ? ALIVE_EVENTS : [];

  const digits = String(business.phone || "").replace(/\D/g, "");
  const waBase = digits ? `https://wa.me/${digits}` : "";
  const photos = events.map((e) => e.image || "").filter(Boolean);

  return (
    <main className="min-h-screen bg-[#F8F4EF] text-[#35232B] font-sans">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&family=DM+Sans:wght@400;500;600;700&display=swap');
        .font-serif { font-family: 'Playfair Display', serif; }
        .font-sans { font-family: 'DM Sans', sans-serif; }
      `}</style>

      <section className="pt-32 pb-16 px-6 text-center bg-white">
        <p className="text-sm font-bold tracking-[0.2em] uppercase mb-4" style={{ color: accent }}>{kicker}</p>
        <h1 className="font-serif text-5xl md:text-7xl text-[#221A18] leading-tight mb-6">{title}</h1>
        <div className="w-24 h-1 mx-auto" style={{ background: accent2 }}></div>
      </section>

      <section className="py-20 px-6">
        <div className="container mx-auto max-w-5xl space-y-12">
          {events.length === 0 ? (
            <p className="text-center text-gray-500">Em breve vamos publicar novidades aqui.</p>
          ) : (
            events.map((ev, i) => (
              <div key={i} className="group flex flex-col md:flex-row gap-8 bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 border border-gray-100">
                {ev.image && (
                  <div className="w-full md:w-1/3 aspect-[4/3] md:aspect-auto overflow-hidden">
                    <PhotoEffect src={ev.image} alt={ev.title} className="w-full h-full object-cover" gallery={photos} />
                  </div>
                )}
                <div className="p-8 flex-1 flex flex-col justify-center">
                  {ev.date && <span className="text-sm font-bold uppercase tracking-wider mb-2" style={{ color: accent2 }}>{ev.date}</span>}
                  <h2 className="font-serif text-3xl font-bold mb-4 text-[#221A18] group-hover:opacity-80 transition-opacity">{ev.title}</h2>
                  {ev.desc && <p className="text-gray-600 leading-relaxed mb-6" style={{ whiteSpace: "pre-line" }}>{ev.desc}</p>}
                  {waBase && (
                    <a
                      href={isAlive ? waBase : `${waBase}?text=${encodeURIComponent(`Olá ${business.name}! Tenho interesse em: ${ev.title}`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-block px-6 py-3 rounded-full font-bold text-sm uppercase tracking-wider text-white self-start transition hover:-translate-y-1"
                      style={{ background: accent }}
                    >
                      {isAlive ? "Reservar para este evento" : "Saber mais no WhatsApp"}
                    </a>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </main>
  );
}