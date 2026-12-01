import { useEffect, useRef, useState } from "react";

// SCROLL CINEMA - Boutique
// Usa os frames que acabaste de fazer push.
// Ao fazer scroll, o ténis roda, igual à modelo no vídeo de referência.

const LOOKS = [
  { id: "court", nome: "Court Legacy", preco: "56.000 Kz", folder: "boutique-court", total: 207 },
  { id: "airmax", nome: "Air Max", preco: "90.000 Kz", folder: "boutique-airmax", total: 362 },
  { id: "trail", nome: "Pegasus Trail", preco: "54.500 Kz", folder: "boutique-trail", total: 181 },
  { id: "zoom", nome: "Air Zoom Rosa", preco: "56.000 Kz", folder: "boutique-zoom", total: 136 },
];

export default function BoutiqueScrollCinema() {
  const [ativo, setAtivo] = useState(0);
  const [frame, setFrame] = useState(1);
  const ref = useRef<HTMLDivElement>(null);
  const look = LOOKS[ativo];

  useEffect(() => {
    function onScroll() {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const total = window.innerHeight * 2; // altura do scroll
      const p = Math.min(1, Math.max(0, -rect.top / total));
      setFrame(Math.max(1, Math.floor(p * look.total)));
    }
    window.addEventListener("scroll", onScroll);
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [look.total]);

  const src = `/frames/${look.folder}/frame-${String(frame).padStart(4, "0")}.webp`;

  return (
    <div>
      {/* BOTÕES DE TROCA */}
      <div style={{ display: "flex", gap: 8, justifyContent: "center", padding: 16, position: "sticky", top: 0, background: "#F5EFE6", zIndex: 10 }}>
        {LOOKS.map((l, i) => (
          <button key={l.id} onClick={() => { setAtivo(i); setFrame(1); window.scrollTo({ top: 0 }); }} style={{ padding: "10px 16px", borderRadius: 999, border: "none", background: i === ativo ? "#111" : "#fff", color: i === ativo ? "#fff" : "#111", fontWeight: 700, cursor: "pointer" }}>
            {l.nome}
          </button>
        ))}
      </div>

      {/* CINEMA - faz scroll para o ténis rodar */}
      <div ref={ref} style={{ height: "300vh", background: "#F5EFE6", position: "relative" }}>
        <div style={{ position: "sticky", top: 0, height: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
          <h2 style={{ fontSize: "clamp(36px, 8vw, 90px)", fontWeight: 900, lineHeight: 0.9, textAlign: "center", margin: 0 }}>
            FICTION,<br />TAILORED.
          </h2>
          <p style={{ margin: "8px 0" }}>{look.nome} - {look.preco} - Faz scroll para rodar</p>
          <img src={src} alt={look.nome} style={{ width: "min(720px, 90vw)", borderRadius: 24, display: "block" }} />
          <div style={{ width: "min(720px, 90vw)", height: 6, background: "#ddd", borderRadius: 999, marginTop: 16 }}>
            <div style={{ width: `${(frame / look.total) * 100}%`, height: "100%", background: "#111", borderRadius: 999 }} />
          </div>
        </div>
      </div>
    </div>
  );
}