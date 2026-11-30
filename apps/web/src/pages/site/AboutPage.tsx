import { Link, useParams } from "react-router-dom";
import SiteNavbar from "../../components/site/SiteNavbar";
import FloatingActions from "../../components/site/FloatingActions";
import { usePublicSite } from "./usePublicSite";

export default function AboutPage() {
  const { slug = "" } = useParams();
  const { business, content, loading, primary, secondary } = usePublicSite();

  if (loading) return <div className="min-h-screen grid place-items-center">A carregar...</div>;
  if (!business) return <div className="min-h-screen grid place-items-center">Negócio não encontrado: {slug}</div>;

  const c = content as any;

  // Tudo dinâmico - nunca mais texto fixo do Alive
  const aboutTitle = c.aboutTitle || c.sobreTitulo || `A Nossa História - ${business.name}`;
  const aboutText = c.aboutText || c.sobre || c.historia || (business as any)?.description || (business as any)?.about || `Conheça a ${business.name}.`;
  const mission = c.mission || c.missao || `Oferecer a melhor experiência aos nossos clientes, com qualidade e dedicação.`;
  const vision = c.vision || c.visao || `Ser uma referência em Luanda pela qualidade e pelo atendimento.`;
  const values: string[] = c.values || c.valores || ["Qualidade", "Atendimento Personalizado", "Paixão pelo que fazemos", "Ambiente Acolhedor"];
  const stats = c.stats || [
    { label: "Anos de Experiência", value: "10+" },
    { label: "Clientes Satisfeitos", value: "5k+" },
    { label: "Avaliação dos Clientes", value: "5.0" },
  ];

  return (
    <main className="min-h-screen bg-[#F8F4EF] text-[#35232B] font-sans">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&family=DM+Sans:wght@400;500;600;700&display=swap');
        .font-serif { font-family: 'Playfair Display', serif; }
        .font-sans { font-family: 'DM Sans', sans-serif; }
      `}</style>

      <SiteNavbar slug={slug} business={business} primary={primary} secondary={secondary} />

      <section className="pt-32 pb-20 px-6 text-center bg-white">
        <div className="container mx-auto max-w-3xl">
          <p className="text-sm font-bold tracking-[0.2em] uppercase mb-4" style={{ color: primary }}>A Nossa História</p>
          <h1 className="font-serif text-5xl md:text-6xl text-[#221A18] leading-tight mb-6">{aboutTitle}</h1>
          <div className="w-24 h-1 mx-auto" style={{ background: secondary }}></div>
        </div>
      </section>

      <section className="py-20 px-6 bg-white">
        <div className="container mx-auto max-w-3xl text-center">
          <p className="text-xl md:text-2xl font-serif italic text-gray-700 mb-8 leading-relaxed">"{aboutText.split('.')[0]}."</p>
          <p className="text-gray-600 leading-relaxed text-lg">{aboutText}</p>
        </div>
      </section>

      <section className="py-20 px-6 bg-[#F8F4EF]">
        <div className="container mx-auto max-w-5xl grid md:grid-cols-2 gap-8">
          <div className="bg-white p-10 rounded-2xl shadow-sm border-t-4" style={{ borderColor: primary }}>
            <h3 className="font-serif text-2xl font-bold mb-4 text-[#221A18]">A Nossa Missão</h3>
            <p className="text-gray-600 leading-relaxed">{mission}</p>
          </div>
          <div className="bg-white p-10 rounded-2xl shadow-sm border-t-4" style={{ borderColor: secondary }}>
            <h3 className="font-serif text-2xl font-bold mb-4 text-[#221A18]">A Nossa Visão</h3>
            <p className="text-gray-600 leading-relaxed">{vision}</p>
          </div>
        </div>
      </section>

      <section className="py-20 px-6 bg-white">
        <div className="container mx-auto max-w-5xl text-center">
          <h2 className="font-serif text-4xl text-[#221A18] mb-12">Os Nossos Valores</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {values.map((v: string, i: number) => (
              <div key={i} className="p-6 rounded-xl bg-[#F8F4EF]">
                <div className="w-12 h-12 mx-auto mb-4 rounded-full flex items-center justify-center text-white font-bold text-xl" style={{ background: primary }}>{i + 1}</div>
                <h4 className="font-bold text-[#221A18]">{v}</h4>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-6 text-white text-center" style={{ background: primary }}>
        <div className="container mx-auto max-w-4xl grid grid-cols-1 md:grid-cols-3 gap-8">
          {stats.map((s: any, i: number) => (
            <div key={i}>
              <div className="font-serif text-5xl font-bold mb-2">{s.value}</div>
              <div className="text-sm uppercase tracking-widest opacity-80">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="py-20 px-6 bg-[#F8F4EF] text-center">
        <div className="container mx-auto max-w-2xl">
          <h2 className="font-serif text-3xl md:text-4xl mb-6 text-[#221A18]">Pronto para nos conhecer?</h2>
          <p className="text-gray-600 mb-8">Venha viver a experiência que temos preparada para si.</p>
          <Link to={`/${slug}/contactos`} className="inline-block px-8 py-4 rounded-full font-bold uppercase tracking-widest text-sm text-white transition hover:-translate-y-1 shadow-lg" style={{ background: primary }}>
            Contacte-nos
          </Link>
        </div>
      </section>

      <FloatingActions phone={business?.phone} primary={primary} />
    </main>
  );
}