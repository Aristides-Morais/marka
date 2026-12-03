import { usePublicSite } from "./usePublicSite";

export default function LocationPage() {
  const { business, content, loading, primary, secondary } = usePublicSite();

  if (loading) return <div className="min-h-screen grid place-items-center bg-[#F8F4EF]">A carregar...</div>;
  if (!business) return <div className="min-h-screen grid place-items-center bg-[#F8F4EF]">Negócio não encontrado.</div>;

  const isAlive = String(business.name || "").toLowerCase().includes("alive");
  const accent = isAlive && !business.primaryColor ? "#6B1020" : primary;
  const loc = (((content as any).location || {}) as { address?: string; hours?: string; mapsLink?: string; image?: string });

  const address = loc.address || business.address || (isAlive ? "Rua Principal, nº 123\nBairro do Miramar\nLuanda, Angola" : "");
  const hours = loc.hours || (isAlive ? "Terça a Domingo\n12h00 - 23h00\n(Fechado à Segunda)" : "");
  const phone = business.phone || (isAlive ? "+244 923 000 000" : "");
  const email = (business as any).email || (isAlive ? "reservas@alive.ao" : "");
  const heroImage = loc.image || (isAlive ? "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1920&q=80" : "");

  const oneLine = address.replace(/\n+/g, ", ");
    const link = (loc.mapsLink || "").trim();
  const isHttp = /^https?:\/\//i.test(link);
  const isEmbedLink = /^https:\/\/(www\.)?google\.com\/maps\/embed/i.test(link);
  const embedSrc = isEmbedLink ? link : oneLine ? `https://maps.google.com/maps?q=${encodeURIComponent(oneLine)}&z=15&output=embed` : "";
  const openLink = isHttp && !isEmbedLink ? link : oneLine ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(oneLine)}` : "";

  const blocks = [
    address && { icon: "📍", title: "Endereço", text: address },
    hours && { icon: "🕒", title: "Horário", text: hours },
    (phone || email) && { icon: "📞", title: "Contacto", text: [phone, email].filter(Boolean).join("\n") },
  ].filter(Boolean) as { icon: string; title: string; text: string }[];

  return (
    <main className="min-h-screen bg-[#F8F4EF] text-[#35232B] font-sans">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&family=DM+Sans:wght@400;500;600;700&display=swap');
        .font-serif { font-family: 'Playfair Display', serif; }
        .font-sans { font-family: 'DM Sans', sans-serif; }
        @keyframes kenburns { 0% { transform: scale(1); } 100% { transform: scale(1.1); } }
        .animate-kenburns { animation: kenburns 20s ease-in-out infinite alternate; }
      `}</style>

      <section
        className="relative h-[60vh] flex items-center justify-center overflow-hidden"
        style={heroImage ? undefined : { background: `linear-gradient(135deg, ${accent}, #1a1214)` }}
      >
        {heroImage && (
          <>
            <img src={heroImage} alt="Localização" className="absolute inset-0 w-full h-full object-cover animate-kenburns" />
            <div className="absolute inset-0 bg-black/60" />
          </>
        )}
        <div className="relative z-10 text-center px-6">
          <p className="text-sm font-bold tracking-[0.2em] uppercase mb-4 text-white/80">Onde Estamos</p>
          <h1 className="font-serif text-5xl md:text-7xl text-white leading-tight">Venha Visitar-nos</h1>
        </div>
      </section>

      <section className="py-24 px-6">
        <div className="container mx-auto max-w-6xl">
          {blocks.length === 0 && !embedSrc ? (
            <p className="text-center text-gray-500">Em breve vamos publicar a nossa localização.</p>
          ) : (
            <>
              {blocks.length > 0 && (
                <div className="grid gap-12 mb-16" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
                  {blocks.map((b) => (
                    <div key={b.title} className="text-center">
                      <div className="w-16 h-16 mx-auto mb-6 rounded-full flex items-center justify-center text-white text-2xl" style={{ background: accent }}>{b.icon}</div>
                      <h3 className="font-serif text-2xl mb-2 text-[#221A18]">{b.title}</h3>
                      <p className="text-gray-600" style={{ whiteSpace: "pre-line" }}>{b.text}</p>
                    </div>
                  ))}
                </div>
              )}

              {embedSrc && (
                <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white h-[500px]">
                  <iframe src={embedSrc} title="Mapa" width="100%" height="100%" style={{ border: 0 }} allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade"></iframe>
                </div>
              )}

              {openLink && (
                <div className="text-center mt-8">
                  <a href={openLink} target="_blank" rel="noreferrer" className="inline-block px-8 py-4 rounded-full font-bold uppercase tracking-widest text-sm text-white shadow-xl transition hover:-translate-y-1" style={{ background: accent }}>
                    Abrir no Google Maps
                  </a>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </main>
  );
}