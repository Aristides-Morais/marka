import { useState } from "react";

const LOOKS = [
  { id: "court", nome: "Court Legacy", preco: "56.000 Kz", foto: "/frames/boutique-court/frame-0100.webp", bg: "#F5EFE6" },
  { id: "airmax", nome: "Air Max", preco: "90.000 Kz", foto: "/frames/boutique-airmax/frame-0180.webp", bg: "#111111" },
  { id: "trail", nome: "Pegasus Trail", preco: "54.500 Kz", foto: "/frames/boutique-trail/frame-0090.webp", bg: "#E8F0E9" },
  { id: "zoom", nome: "Air Zoom Rosa", preco: "56.000 Kz", foto: "/frames/boutique-zoom/frame-0060.webp", bg: "#FDE8EC" },
];

export default function BoutiqueLojaAnimada() {
  const [ativo, setAtivo] = useState(0);
  const [animando, setAnimando] = useState(false);
  const look = LOOKS[ativo];

  function trocar(i: number) {
    if (i === ativo) return;
    setAnimando(true);
    setTimeout(() => { setAtivo(i); setAnimando(false); }, 300);
  }

  return (
    <div style={{ background: look.bg, padding: 24, overflow: "hidden", transition: "background 0.6s" }}>
      <h1 key={look.id} style={{ fontSize: "clamp(42px, 9vw, 90px)", fontWeight: 900, lineHeight: 0.9, margin: 0, color: look.bg === "#111111" ? "#fff" : "#111", animation: "subir 0.7s cubic-bezier(0.22,1,0.36,1) both" }}>
        LOJA<br />BOUTIQUE.
      </h1>
      <p style={{ opacity: 0.7, color: look.bg === "#111111" ? "#fff" : "#111" }}>{look.nome} - {look.preco}</p>

      <div style={{ maxWidth: 620, margin: "24px auto", borderRadius: 24, overflow: "hidden" }}>
        <img key={look.id} src={look.foto} alt={look.nome}
          style={{ width: "100%", display: "block", aspectRatio: "4/3", objectFit: "cover", transform: animando ? "translateX(-40px) scale(0.96) rotate(-2deg)" : "translateX(0) scale(1) rotate(0deg)", opacity: animando ? 0 : 1, transition: "all 0.3s ease" }} />
      </div>

      <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
        {LOOKS.map((l, i) => (
          <button key={l.id} onClick={() => trocar(i)} style={{ padding: "10px 18px", borderRadius: 999, border: "none", background: i === ativo ? "#111" : "#fff", color: i === ativo ? "#fff" : "#111", fontWeight: 700, cursor: "pointer" }}>
            {l.nome}
          </button>
        ))}
      </div>
      <style>{`@keyframes subir { from { transform: translateY(60px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }`}</style>
    </div>
  );
}