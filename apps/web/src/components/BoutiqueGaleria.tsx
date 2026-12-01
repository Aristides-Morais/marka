// GALERIA - Boutique - Aqui é vídeo normal, como pediste.
// Início e Loja = animação. Galeria = vídeo.

const VIDEOS = [
  { nome: "Court Legacy - 56.000 Kz", video: "/frames/boutique/video%201.mp4" },
  { nome: "Air Max - 90.000 Kz", video: "/frames/boutique/video%202.mp4" },
  { nome: "Pegasus Trail - 54.500 Kz", video: "/frames/boutique/video%203.mp4" },
  { nome: "Air Zoom Rosa - 56.000 Kz", video: "/frames/boutique/video%204.mp4" },
];

export default function BoutiqueGaleria() {
  return (
    <div style={{ background: "#fff", padding: 24 }}>
      <h2 style={{ fontSize: "clamp(32px, 6vw, 56px)", fontWeight: 900, margin: "0 0 16px" }}>GALERIA.</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 16 }}>
        {VIDEOS.map((v) => (
          <figure key={v.video} style={{ margin: 0, borderRadius: 20, overflow: "hidden", background: "#111" }}>
            <video src={v.video} controls playsInline preload="metadata" style={{ width: "100%", aspectRatio: "9/16", objectFit: "cover", display: "block" }} />
            <figcaption style={{ padding: "12px 14px", background: "#fff", fontWeight: 700, fontSize: 14 }}>{v.nome}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}