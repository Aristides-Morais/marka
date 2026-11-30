import { useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../../lib/api";
import { BUSINESS_TYPES, type BusinessTypeKey } from "../../lib/businessTypes";

type Props = { business: any; type: BusinessTypeKey; slug: string };

const NOTES: Partial<Record<BusinessTypeKey, string>> = {
  tatuador:
    "Depois de enviar, pode mandar as imagens de referência diretamente na conversa do WhatsApp. Para confirmar a sessão pode ser pedido um depósito, combinamos os detalhes consigo.",
  clinica: "Em caso de emergência, ligue diretamente para a clínica.",
};

export default function WhatsAppBookingForm({ business, type, slug }: Props) {
  const cfg = BUSINESS_TYPES[type];
  const [values, setValues] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const primary = business?.primaryColor || "#512638";
  const waNumber = String(business?.phone || business?.whatsapp || "244923000000").replace(/\D/g, "");
  const today = new Date().toISOString().slice(0, 10);
  const setV = (k: string, v: string) => setValues((s) => ({ ...s, [k]: v }));
  const get = (k: string) => String(values[k] || "").trim();

  const missing = cfg.bookingFields.filter((f) => f.required && !get(f.key));
  const phoneOk = get("telefone").replace(/\D/g, "").length >= 9;

  function buildMessage() {
    const lines = cfg.bookingFields.filter((f) => get(f.key)).map((f) => `• ${f.label}: ${get(f.key)}`);
    return `${cfg.whatsappIntro}\n\n${lines.join("\n")}\n\nEnviado pelo site de ${business?.name || ""}`;
  }
  const waLink = () => `https://wa.me/${waNumber}?text=${encodeURIComponent(buildMessage())}`;

  function submit() {
    if (missing.length > 0 || !phoneOk) {
      setError("Preencha os campos com * e um telefone válido.");
      return;
    }
    setError("");
    window.open(waLink(), "_blank");
    setSent(true);

    // Guarda no sistema sem bloquear o WhatsApp (só se houver data)
    if (get("data")) {
      try {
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
      } catch {
        /* data inválida: segue só pelo WhatsApp */
      }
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