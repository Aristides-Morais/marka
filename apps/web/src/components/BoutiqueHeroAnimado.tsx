import { useState } from "react";

// LOJA ANIMADA - Boutique
// Galeria = vídeo normal. Aqui = animação igual à referência.

const PRODUTOS = [
  { id: "court", nome: "Court Legacy", preco: "56.000 Kz", desc: "Branco / Bege - Clássico para o dia a dia", video: "/frames/boutique/video%201.mp4" },
  { id: "airmax", nome: "Air Max", preco: "90.000 Kz", desc: "Branco / Preto - Bolha Air Max, conforto total", video: "/frames/boutique/video%202.mp4" },
  { id: "trail", nome: "Pegasus Trail", preco: "54.500 Kz", desc: "Azul / Rosa - Leve, colorido, chama atenção", video: "/frames/boutique/video%203.mp4" },
  { id: "zoom", nome: "Air Zoom Rosa", preco: "56.000 Kz", desc: "Rosa / Coral - Gravado dentro da loja", video: "/frames/boutique/video%204.mp4" },
];

export default function BoutiqueLojaAnimada() {
  const [selecionado, setSelecionado] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const p = PRODUTOS[selecionado];

  return (
    <div style={{ background: "#F5EFE6", padding: 24 }}>
      <h2 style={{ fontSize: "clamp(32px, 6vw, 64px)", fontWeight: 900, lineHeight: 0.95, margin: "0 0 8px" }}>
        LOJA<br />BOUTIQUE.
      </h2>
      <p style={{ opacity: 0.7, marginBottom: 24 }}>Clica num ténis para ver o detalhe animado.</p>

      {/* GRELHA DE PRODUTOS - ANIMADA */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 16 }}>
        {PRODUTOS.map((prod, i) => (
          <button
            key={prod.id}
            onClick={() => setSelecionado(i)}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            style={{
              border: i === selecionado ? "2px solid #111" : "1px solid #ddd",
              borderRadius: 20, overflow: "hidden", background: "#fff",
              padding: 0, cursor: "pointer", textAlign: "left",
              transform: hover === i ? "translateY(-6px) scale(1.02)" : "translateY(0)",
              transition: "all 0.3s ease",
              boxShadow: hover === i ? "0 20px 40px rgba(0,0,0,0.15)" : "none",
            }}
          >
            <video src={prod.video} muted loop playsInline autoPlay={hover === i} preload="metadata" style={{ width: "100%", aspectRatio: "1/1", objectFit: "cover", display: "block" }} />
            <div style={{ padding: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800 }}>
                <span>{prod.nome}</span>
                <span>{prod.preco}</span>
              </div>
              <div style={{ fontSize: 13, opacity: 0.6, marginTop: 4 }}>{prod.desc}</div>
            </div>
          </button>
        ))}
      </div>

      {/* DETALHE ANIMADO - igual à referência */}
      <div key={p.id} style={{ marginTop: 24, background: "#111", color: "#fff", borderRadius: 24, overflow: "hidden", display: "grid", gridTemplateColumns: "1fr 1fr", animation: "subir 0.6s ease both" }}>
        <video src={p.video} autoPlay muted loop playsInline style={{ width: "100%", height: "100%", objectFit: "cover", minHeight: 300 }} />
        <div style={{ padding: 28, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ fontSize: 12, letterSpacing: 2, opacity: 0.6 }}>BOUTIQUE - NIKE</div>
          <h3 style={{ fontSize: "clamp(28px, 4vw, 48px)", margin: "8px 0", lineHeight: 1 }}>{p.nome}</h3>
          <p style={{ opacity: 0.8 }}>{p.desc}</p>
          <div style={{ fontSize: 28, fontWeight: 900, margin: "12px 0" }}>{p.preco}</div>
          <a href="https://wa.me/244000000000?text=Quero%20o%20Nike%20" target="_blank" rel="noreferrer" style={{ background: "#fff", color: "#111", padding: "14px 20px", borderRadius: 999, textAlign: "center", fontWeight: 800, textDecoration: "none" }}>
            Comprar no WhatsApp
          </a>
          <span style={{ fontSize: 12, opacity: 0.5, marginTop: 8 }}>Troca o número 244000000000 pelo teu número real.</span>
        </div>
      </div>

      <style>{`@keyframes subir { from { transform: translateY(40px); opacity: 0; } to { transform: translateY(0); opacity: 1; } } @media (max-width: 700px) { div[style*="gridTemplateColumns: 1fr 1fr"] { grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}