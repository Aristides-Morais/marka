import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../../lib/api";
import { BUSINESS_TYPES, type BusinessTypeKey } from "../../lib/businessTypes";

type Props = { business: any; type: BusinessTypeKey; slug: string };
type Product = { id: string; name: string; price: number; imageUrl?: string | null; stock?: number | null };

const NOTES: Partial<Record<BusinessTypeKey, string>> = {
  tatuador:
    "Depois de enviar, pode mandar as imagens de referência diretamente na conversa do WhatsApp. Para confirmar a sessão pode ser pedido um depósito, combinamos os detalhes consigo.",
  clinica: "Em caso de emergência, ligue diretamente para a clínica.",
};

const kz = (n: number) => `${(Math.round((Number(n) || 0) * 100) / 100).toLocaleString("pt-AO")} Kz`;

export default function WhatsAppBookingForm({ business, type, slug }: Props) {
  const cfg = BUSINESS_TYPES[type];
  const needsProducts = type === "boutique";

  const [values, setValues] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoaded, setProductsLoaded] = useState(!needsProducts);
  const [qty, setQty] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!needsProducts || !slug) return;
    let live = true;
    apiFetch<any>("/api/v1/products", { skipAuth: true, tenant: slug })
      .then((p) => {
        if (!live) return;
        const list = Array.isArray(p) ? p : p?.products || p?.data || [];
        setProducts(
          (Array.isArray(list) ? list : []).map((x: any) => ({
            ...x,
            price: Number(x.price) || 0,
            stock: x.stock == null ? null : Number(x.stock),
          }))
        );
      })
      .catch(() => {})
      .finally(() => {
        if (live) setProductsLoaded(true);
      });
    return () => {
      live = false;
    };
  }, [needsProducts, slug]);

  const primary = business?.primaryColor || "#512638";
  const waNumber = String(business?.phone || business?.whatsapp || "244923000000").replace(/\D/g, "");
  const today = new Date().toISOString().slice(0, 10);
  const setV = (k: string, v: string) => setValues((s) => ({ ...s, [k]: v }));
  const get = (k: string) => String(values[k] || "").trim();

  const hasCatalog = needsProducts && products.length > 0;
  const items = products.filter((p) => (qty[p.id] || 0) > 0).map((p) => ({ ...p, qty: qty[p.id] }));
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);

  const changeQty = (p: Product, delta: number) => {
    setQty((q) => {
      const next = Math.max(0, (q[p.id] || 0) + delta);
      if (p.stock != null && next > p.stock) return q;
      return { ...q, [p.id]: next };
    });
  };

  const missing = cfg.bookingFields.filter((f) => f.required && !get(f.key));
  const phoneOk = get("telefone").replace(/\D/g, "").length >= 9;
  const productMissing = needsProducts && productsLoaded && (hasCatalog ? items.length === 0 : !get("produto"));

  function buildMessage() {
    const lines = cfg.bookingFields.filter((f) => get(f.key)).map((f) => `• ${f.label}: ${get(f.key)}`);
    let productBlock = "";
    if (needsProducts) {
      if (hasCatalog) {
        productBlock = `Produtos:\n${items.map((i) => `• ${i.qty}x ${i.name} - ${kz(i.price * i.qty)}`).join("\n")}\nTotal: ${kz(total)}\n\n`;
      } else if (get("produto")) {
        productBlock = `Produto: ${get("produto")}\n\n`;
      }
    }
    return `${cfg.whatsappIntro}\n\n${productBlock}${lines.join("\n")}\n\nEnviado pelo site de ${business?.name || ""}`;
  }
  const waLink = () => `https://wa.me/${waNumber}?text=${encodeURIComponent(buildMessage())}`;

  function submit() {
    if (missing.length > 0 || !phoneOk) {
      setError("Preencha os campos com * e um telefone válido.");
      return;
    }
    if (productMissing) {
      setError(hasCatalog ? "Escolha pelo menos um produto." : "Diga-nos que produto deseja encomendar.");
      return;
    }
    setError("");
    window.open(waLink(), "_blank");
    setSent(true);

    // Guarda no sistema sem bloquear o WhatsApp
    try {
      if (needsProducts && hasCatalog && items.length > 0) {
        apiFetch("/api/v1/orders", {
          method: "POST",
          skipAuth: true,
          tenant: slug,
          body: JSON.stringify({
            customerName: get("nome"),
            customerPhone: get("telefone"),
            customerAddress: get("morada") || "-",
            items: items.map((i) => ({ productId: i.id, quantity: i.qty })),
          }),
        }).catch(() => null);
      } else if (get("data")) {
        const hora = /^\d{2}:\d{2}$/.test(get("hora")) ? get("hora") : "09:00";
        const start = new Date(`${get("data")}T${hora}:00`).toISOString();
        const notes = cfg.bookingFields
          .filter((f) => !["nome", "telefone", "data", "hora"].includes(f.key) && get(f.key))
          .map((f) => `${f.label}: ${get(f.key)}`)
          .join(" | ");
        apiFetch("/api/v1/reservations", {
          method: "POST",
          skipAuth: true,
          tenant: slug,
          body: JSON.stringify({
            clientName: get("nome"),
            clientPhone: get("telefone"),
            startTime: start,
            notes: `[${cfg.label.toUpperCase()}] ${notes}`,
          }),
        }).catch(() => null);
      }
    } catch {
      /* segue só pelo WhatsApp */
    }
  }

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "12px 14px",
    borderRadius: 12,
    border: "1px solid #E5DDD6",
    fontSize: 15,
    background: "#fff",
  };

  return (
    <main className="min-h-screen bg-[#F8F4EF] font-sans pt-32 pb-24 px-6">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap'); .font-serif{font-family:'Playfair Display',serif} .font-sans{font-family:'DM Sans',sans-serif}`}</style>

      <div className="max-w-xl mx-auto">
        <p className="text-sm font-bold tracking-[0.2em] uppercase mb-3" style={{ color: primary }}>{cfg.label}</p>
        <h1 className="font-serif text-4xl md:text-5xl text-[#221A18] mb-3">{cfg.bookingTitle}</h1>
        <p className="text-gray-500 mb-8">Preencha os dados e enviamos tudo organizado para o nosso WhatsApp.</p>

        {sent ? (
          <div className="bg-white rounded-3xl border p-6 text-center">
            <div className="text-5xl mb-3">✅</div>
            <h2 className="font-serif text-2xl font-bold mb-2">Mensagem preparada</h2>
            <p className="text-gray-500 text-sm mb-5">Se o WhatsApp não abriu, toque no botão abaixo.</p>
            <a href={waLink()} target="_blank" rel="noreferrer" className="block py-4 rounded-full text-white font-bold" style={{ background: "#25D366" }}>
              Abrir WhatsApp
            </a>
            <button type="button" onClick={() => setSent(false)} className="mt-4 text-sm underline text-gray-500 font-bold">
              Editar dados
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border p-6 space-y-4">
            {needsProducts && (
              <div>
                <label className="block text-sm font-bold mb-2">Produtos *</label>
                {!productsLoaded ? (
                  <p className="text-sm text-gray-500">A carregar produtos...</p>
                ) : hasCatalog ? (
                  <div className="space-y-2">
                    {products.map((p) => {
                      const soldOut = p.stock != null && p.stock <= 0;
                      const q = qty[p.id] || 0;
                      return (
                        <div key={p.id} className="flex items-center gap-3 border border-[#EDE6DF] rounded-2xl p-2">
                          <div className="w-14 h-14 rounded-xl overflow-hidden bg-[#EDE6DF] shrink-0">
                            {p.imageUrl ? <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" /> : null}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-sm break-words">{p.name}</p>
                            <p className="text-sm" style={{ color: primary }}>{soldOut ? "Esgotado" : kz(p.price)}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button type="button" onClick={() => changeQty(p, -1)} disabled={q === 0} className="w-9 h-9 rounded-full border font-bold disabled:opacity-30">-</button>
                            <span className="font-bold w-5 text-center">{q}</span>
                            <button
                              type="button"
                              onClick={() => changeQty(p, 1)}
                              disabled={soldOut || (p.stock != null && q >= p.stock)}
                              className="w-9 h-9 rounded-full text-white font-bold disabled:opacity-30"
                              style={{ background: primary }}
                            >
                              +
                            </button>
                          </div>
                        </div>
                      );
                    })}
                    <p className="text-right font-bold pt-1">Total: <span style={{ color: primary }}>{kz(total)}</span></p>
                  </div>
                ) : (
                  <input
                    style={inputStyle}
                    placeholder="Que produto deseja encomendar?"
                    value={values.produto || ""}
                    onChange={(e) => setV("produto", e.target.value)}
                  />
                )}
              </div>
            )}

            {cfg.bookingFields.map((f) => (
              <div key={f.key}>
                <label className="block text-sm font-bold mb-1">
                  {f.label}{f.required ? " *" : ""}
                </label>
                {f.type === "select" ? (
                  <select style={inputStyle} value={values[f.key] || ""} onChange={(e) => setV(f.key, e.target.value)}>
                    <option value="">Escolher...</option>
                    {(f.options || []).map((o) => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                ) : f.type === "textarea" ? (
                  <textarea
                    style={{ ...inputStyle, minHeight: 90 }}
                    placeholder={f.placeholder}
                    value={values[f.key] || ""}
                    onChange={(e) => setV(f.key, e.target.value)}
                  />
                ) : (
                  <input
                    style={inputStyle}
                    type={f.type === "file" ? "text" : f.type}
                    min={f.type === "date" ? today : undefined}
                    placeholder={f.placeholder}
                    value={values[f.key] || ""}
                    onChange={(e) => setV(f.key, e.target.value)}
                  />
                )}
              </div>
            ))}

            {NOTES[type] && <p className="text-xs text-gray-500 bg-[#F8F4EF] rounded-xl p-3">{NOTES[type]}</p>}
                        <p className="text-xs text-gray-500">
              Ao enviar, aceita que os seus dados (nome, telefone e detalhes do pedido) sejam usados só para responder a este pedido. Veja a nossa <Link to={`/${slug}/privacidade`} className="underline">Política de Privacidade</Link>.
            </p>
            {error && <p className="text-sm text-red-600 font-bold">{error}</p>}

            <button type="button" onClick={submit} className="w-full py-4 rounded-full text-white font-bold" style={{ background: primary }}>
              Enviar pelo WhatsApp →
            </button>
          </div>
        )}

        <div className="mt-8 text-center">
          <Link to={`/${slug}`} className="text-sm text-gray-500">← Voltar ao site</Link>
        </div>
      </div>
    </main>
  );
}