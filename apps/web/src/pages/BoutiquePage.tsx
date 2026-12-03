import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiFetch } from "../lib/api";
import { socialUrl } from "../lib/siteContent";
import { optImg } from "../lib/img";

type Product = {
  id: string;
  name: string;
  description?: string | null;
  price: number;
  stock?: number | null;
  imageUrl?: string | null;
  category?: string | null;
  sizes?: unknown;
  colors?: unknown;
};

type CartLine = {
  key: string;
  id: string;
  name: string;
  price: number;
  imageUrl?: string | null;
  size?: string;
  color?: string;
  qty: number;
};

type LineInfo = { qty: number; name: string; price: number; size?: string; color?: string };

const PAYMENTS = ["Multicaixa Express", "Transferência", "Dinheiro na entrega", "TPA"];
const kz = (n: number) => `${(Math.round((Number(n) || 0) * 100) / 100).toLocaleString("pt-AO")} Kz`;
const inputCls = "w-full border border-[#E5DDD6] rounded-xl px-4 py-3 text-sm bg-white";

const SIZE_RE = "tamanhos?|sizes?";
const COLOR_RE = "cor(?:es)?|colou?rs?";

function toList(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter(Boolean);
  if (typeof value === "string") return value.split(/[,;/]/).map((v) => v.trim()).filter(Boolean);
  return [];
}

function fromDescription(desc: string | null | undefined, pattern: string): string[] {
  const m = String(desc || "").match(new RegExp(`\\b(?:${pattern})\\s*:\\s*([^\\n|]+)`, "i"));
  return m ? toList(m[1]) : [];
}

function getSizes(p: Product): string[] {
  const a = toList(p.sizes);
  return a.length ? a : fromDescription(p.description, SIZE_RE);
}

function getColors(p: Product): string[] {
  const a = toList(p.colors);
  return a.length ? a : fromDescription(p.description, COLOR_RE);
}

function cleanDescription(desc?: string | null): string {
  return String(desc || "")
    .replace(new RegExp(`\\b(?:${SIZE_RE}|${COLOR_RE})\\s*:\\s*[^\\n|]+\\|?`, "gi"), "")
    .replace(/\s*\|\s*$/g, "")
    .trim();
}

const cartKey = (slug: string) => `marka-cart-${slug}`;
function loadCart(slug: string): CartLine[] {
  try {
    const raw = localStorage.getItem(cartKey(slug));
    const v = raw ? JSON.parse(raw) : [];
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
function saveCart(slug: string, lines: CartLine[]) {
  try {
    localStorage.setItem(cartKey(slug), JSON.stringify(lines));
  } catch {
    /* sem armazenamento: segue sem guardar */
  }
}

function Chips({ options, value, onChange, primary }: { options: string[]; value: string; onChange: (v: string) => void; primary: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = value === o;
        return (
          <button
            key={o}
            type="button"
            onClick={() => onChange(o)}
            className="px-4 py-2 rounded-full border text-sm font-bold transition"
            style={{ background: on ? primary : "#fff", color: on ? "#fff" : "#1a1412", borderColor: on ? primary : "#E5DDD6" }}
          >
            {o}
          </button>
        );
      })}
    </div>
  );
}

export default function BoutiquePage() {
  const { slug = "", productId } = useParams();
  const [business, setBusiness] = useState<any>(null);
  const [content, setContent] = useState<any>({});
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [cart, setCart] = useState<CartLine[]>(() => loadCart(slug));
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Todas");
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [priceLimit, setPriceLimit] = useState<number | null>(null);

  const [selSize, setSelSize] = useState("");
  const [selColor, setSelColor] = useState("");
  const [pickError, setPickError] = useState("");

  const [form, setForm] = useState({ nome: "", telefone: "", endereco: "", pagamento: PAYMENTS[0], obs: "" });
  const [formError, setFormError] = useState("");
  const [sentLink, setSentLink] = useState("");

  useEffect(() => {
    if (!slug) return;
    let live = true;
    Promise.all([
      apiFetch<any>("/api/v1/business/info", { skipAuth: true, tenant: slug }).catch(() => ({})),
      apiFetch<any>("/api/v1/products", { skipAuth: true, tenant: slug }).catch(() => []),
      apiFetch<any>("/api/v1/site-content", { skipAuth: true, tenant: slug }).catch(() => null),
    ])
      .then(([b, p, s]) => {
        if (!live) return;
        setBusiness(b || {});
        const list = Array.isArray(p) ? p : p?.products || p?.data || [];
        setProducts(
          (Array.isArray(list) ? list : []).map((x: any) => ({
            ...x,
            price: Number(x.price) || 0,
            stock: x.stock == null ? null : Number(x.stock),
          }))
        );
        setContent(s?.content || {});
      })
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, [slug]);

  useEffect(() => {
    saveCart(slug, cart);
  }, [slug, cart]);

  useEffect(() => {
    setSelSize("");
    setSelColor("");
    setPickError("");
    window.scrollTo(0, 0);
  }, [productId]);

  const primary = business?.primaryColor || "#512638";
  const businessName = business?.name || "Loja";
  const waNumber = String(business?.phone || business?.whatsapp || "244923000000").replace(/\D/g, "");
  const instaUrl = socialUrl("instagram", (content?.social?.instagram || business?.instagram));

  const categories = useMemo(
    () => ["Todas", ...Array.from(new Set(products.map((p) => p.category).filter(Boolean) as string[]))],
    [products]
  );
  const allSizes = useMemo(() => Array.from(new Set(products.flatMap((p) => getSizes(p)))), [products]);
  const allColors = useMemo(() => Array.from(new Set(products.flatMap((p) => getColors(p)))), [products]);
  const maxPrice = useMemo(() => Math.max(0, ...products.map((p) => p.price || 0)), [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (category !== "Todas" && p.category !== category) return false;
      if (size && !getSizes(p).includes(size)) return false;
      if (color && !getColors(p).includes(color)) return false;
      if (priceLimit !== null && p.price > priceLimit) return false;
      if (q && !`${p.name} ${p.description || ""}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, search, category, size, color, priceLimit]);

  const filtersActive = category !== "Todas" || size || color || priceLimit !== null || search;
  const clearFilters = () => {
    setSearch("");
    setCategory("Todas");
    setSize("");
    setColor("");
    setPriceLimit(null);
  };

  const total = cart.reduce((s, l) => s + l.price * l.qty, 0);
  const count = cart.reduce((s, l) => s + l.qty, 0);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2200);
  };

  const lineText = (l: LineInfo) => {
    const opts = [l.size && `Tam: ${l.size}`, l.color && `Cor: ${l.color}`].filter(Boolean).join(", ");
    return `• ${l.qty}x ${l.name}${opts ? ` (${opts})` : ""} - ${kz(l.price * l.qty)}`;
  };

  function validPick(p: Product) {
    if (getSizes(p).length && !selSize) {
      setPickError("Escolha o tamanho.");
      return false;
    }
    if (getColors(p).length && !selColor) {
      setPickError("Escolha a cor.");
      return false;
    }
    setPickError("");
    return true;
  }

  function addToCart(p: Product) {
    if (!validPick(p)) return;
    const key = `${p.id}|${selSize}|${selColor}`;
    setCart((c) => {
      if (c.find((l) => l.key === key)) return c.map((l) => (l.key === key ? { ...l, qty: l.qty + 1 } : l));
      return [
        ...c,
        { key, id: p.id, name: p.name, price: p.price, imageUrl: p.imageUrl, size: selSize || undefined, color: selColor || undefined, qty: 1 },
      ];
    });
    flash("Adicionado ao carrinho");
  }

  function changeQty(key: string, delta: number) {
    setCart((c) => c.map((l) => (l.key === key ? { ...l, qty: l.qty + delta } : l)).filter((l) => l.qty > 0));
  }

  const buyLink = (p: Product) => {
    const text = `Olá ${businessName}! Quero comprar:\n\n${lineText({ qty: 1, name: p.name, price: p.price, size: selSize, color: selColor })}\n\n${window.location.href}`;
    return `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;
  };

  function sendOrder() {
    const digits = form.telefone.replace(/\D/g, "");
    if (cart.length === 0) {
      setFormError("O carrinho está vazio.");
      return;
    }
    if (form.nome.trim().length < 2 || digits.length < 9 || form.endereco.trim().length < 5) {
      setFormError("Preencha o nome, um telefone válido e o endereço de entrega.");
      return;
    }
    setFormError("");
    const text =
      `Olá ${businessName}! Quero fazer uma encomenda:\n\n${cart.map(lineText).join("\n")}\n\nTotal: ${kz(total)}\n\n` +
      `👤 ${form.nome.trim()}\n📞 ${form.telefone.trim()}\n📍 ${form.endereco.trim()}\n💳 ${form.pagamento}\n📝 ${form.obs.trim() || "-"}`;
    const link = `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;

    // Guarda a encomenda no sistema, sem bloquear o WhatsApp
    apiFetch("/api/v1/orders", {
      method: "POST",
      skipAuth: true,
      tenant: slug,
      body: JSON.stringify({
        customerName: form.nome.trim(),
        customerPhone: form.telefone.trim(),
        customerAddress: form.endereco.trim(),
        items: cart.map((l) => ({ productId: l.id, quantity: l.qty })),
      }),
    }).catch(() => null);

    window.open(link, "_blank");
    setSentLink(link);
    setCart([]);
  }

  if (loading) {
    return <main className="min-h-screen grid place-items-center bg-[#F8F4EF]">A carregar...</main>;
  }

  const current = productId ? products.find((p) => p.id === productId) : undefined;
  const curSizes = current ? getSizes(current) : [];
  const curColors = current ? getColors(current) : [];
  const curInStock = current ? current.stock == null || current.stock > 0 : false;

  const policies = [
    { title: "Entrega", text: content.deliveryPolicy || "Entregamos em Luanda. O valor e o prazo combinam-se consigo pelo WhatsApp, conforme a sua zona." },
    { title: "Trocas e devoluções", text: content.returnsPolicy || "Aceitamos trocas em até 7 dias, com a peça sem uso e com etiqueta. Fale connosco pelo WhatsApp." },
    { title: "Pagamento", text: content.paymentPolicy || "Multicaixa Express, transferência, TPA ou dinheiro na entrega." },
  ];

  const heroBg = content.lojaImage
    ? `linear-gradient(rgba(0,0,0,.55), rgba(0,0,0,.55)), url(${content.lojaImage}) center/cover`
    : `linear-gradient(135deg, ${primary}, #1a1214)`;

  return (
    <main className="min-h-screen bg-[#F8F4EF] text-[#221A18] font-sans pt-28 pb-28">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap'); .font-serif{font-family:'Playfair Display',serif} .font-sans{font-family:'DM Sans',sans-serif}`}</style>

      {toast && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[110] px-6 py-3 rounded-full shadow-2xl text-sm font-bold text-white" style={{ background: primary }}>
          {toast}
        </div>
      )}

      {productId ? (
        /* ========== PÁGINA DO PRODUTO ========== */
        <section className="max-w-5xl mx-auto px-6">
          <Link to={`/${slug}/loja`} className="inline-block mb-6 text-sm font-bold" style={{ color: primary }}>
            ← Voltar à loja
          </Link>

          {!current ? (
            <p className="text-gray-500">Produto não encontrado.</p>
          ) : (
            <div className="grid md:grid-cols-2 gap-8 md:gap-12">
              <div className="aspect-[3/4] rounded-3xl overflow-hidden bg-[#EDE6DF]">
                {current.imageUrl ? (
                  <img src={optImg(current.imageUrl, 1000)} alt={current.name} decoding="async" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full grid place-items-center font-serif text-7xl opacity-30" style={{ color: primary }}>
                    {current.name.charAt(0)}
                  </div>
                )}
              </div>

              <div>
                {current.category && <p className="text-xs font-bold tracking-[0.2em] uppercase mb-2" style={{ color: primary }}>{current.category}</p>}
                <h1 className="font-serif text-3xl md:text-4xl mb-3">{current.name}</h1>
                <p className="text-2xl font-bold mb-3" style={{ color: primary }}>{kz(current.price)}</p>
                <p className="text-sm font-bold mb-4" style={{ color: curInStock ? "#15803d" : "#b91c1c" }}>
                  {curInStock ? "Disponível" : "Esgotado"}
                </p>
                {cleanDescription(current.description) && (
                  <p className="text-gray-600 leading-relaxed mb-6">{cleanDescription(current.description)}</p>
                )}

                {curSizes.length > 0 && (
                  <div className="mb-5">
                    <p className="text-sm font-bold mb-2">Tamanho</p>
                    <Chips options={curSizes} value={selSize} onChange={(v) => { setSelSize(v); setPickError(""); }} primary={primary} />
                  </div>
                )}
                {curColors.length > 0 && (
                  <div className="mb-5">
                    <p className="text-sm font-bold mb-2">Cor</p>
                    <Chips options={curColors} value={selColor} onChange={(v) => { setSelColor(v); setPickError(""); }} primary={primary} />
                  </div>
                )}

                {pickError && <p className="text-sm text-red-600 font-bold mb-3">{pickError}</p>}

                {curInStock ? (
                  <div className="flex flex-col sm:flex-row gap-3">
                    <a
                      href={buyLink(current)}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => { if (!validPick(current)) e.preventDefault(); }}
                      className="flex-1 text-center py-4 rounded-full text-white font-bold"
                      style={{ background: "#25D366" }}
                    >
                      Comprar pelo WhatsApp
                    </a>
                    <button type="button" onClick={() => addToCart(current)} className="flex-1 py-4 rounded-full text-white font-bold" style={{ background: primary }}>
                      Adicionar ao carrinho
                    </button>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">Este produto está esgotado. Pergunte-nos pelo WhatsApp quando volta a haver stock.</p>
                )}
              </div>
            </div>
          )}
        </section>
      ) : (
        /* ========== CATÁLOGO ========== */
        <>
          <section className="px-6 pb-8">
            <div className="max-w-6xl mx-auto rounded-3xl p-8 md:p-12 text-white" style={{ background: heroBg }}>
              <p className="text-xs font-bold tracking-[0.25em] uppercase opacity-70 mb-3">Loja</p>
              <h1 className="font-serif text-4xl md:text-5xl mb-3">{content.lojaTitle || "A nossa loja"}</h1>
              <p className="opacity-85 max-w-xl">{content.lojaSubtitle || "Escolha as suas peças e encomende pelo WhatsApp."}</p>
            </div>
          </section>

          <section className="px-6">
            <div className="max-w-6xl mx-auto">
              <div className="bg-white rounded-2xl border border-[#EDE6DF] p-4 mb-6 space-y-4">
                <input className={inputCls} placeholder="Procurar produto..." value={search} onChange={(e) => setSearch(e.target.value)} />

                {categories.length > 1 && <Chips options={categories} value={category} onChange={setCategory} primary={primary} />}

                <div className="grid sm:grid-cols-3 gap-3">
                  {allSizes.length > 0 && (
                    <select className={inputCls} value={size} onChange={(e) => setSize(e.target.value)}>
                      <option value="">Todos os tamanhos</option>
                      {allSizes.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  )}
                  {allColors.length > 0 && (
                    <select className={inputCls} value={color} onChange={(e) => setColor(e.target.value)}>
                      <option value="">Todas as cores</option>
                      {allColors.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  )}
                  {maxPrice > 0 && (
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Preço até {kz(priceLimit ?? maxPrice)}</label>
                      <input
                        type="range"
                        min={0}
                        max={maxPrice}
                        step={500}
                        value={priceLimit ?? maxPrice}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          setPriceLimit(v >= maxPrice ? null : v);
                        }}
                        className="w-full"
                      />
                    </div>
                  )}
                </div>

                {filtersActive && (
                  <button type="button" onClick={clearFilters} className="text-xs font-bold underline text-gray-500">
                    Limpar filtros
                  </button>
                )}
              </div>

              <p className="text-sm text-gray-500 mb-4">{filtered.length} produto(s)</p>

              {filtered.length === 0 ? (
                <div className="bg-white rounded-3xl border border-[#EDE6DF] p-10 text-center text-gray-500">Nenhum produto encontrado.</div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                  {filtered.map((p) => {
                    const inStock = p.stock == null || p.stock > 0;
                    const sizes = getSizes(p);
                    return (
                      <Link key={p.id} to={`/${slug}/loja/${p.id}`} className="group block bg-white rounded-2xl border border-[#EDE6DF] overflow-hidden hover:shadow-xl transition">
                        <div className="relative aspect-[3/4] bg-[#EDE6DF] overflow-hidden">
                          {p.imageUrl ? (
                            <img src={optImg(p.imageUrl, 600)} alt={p.name} loading="lazy" decoding="async" className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                          ) : (
                            <div className="w-full h-full grid place-items-center font-serif text-5xl opacity-30" style={{ color: primary }}>{p.name.charAt(0)}</div>
                          )}
                          {!inStock && <span className="absolute top-3 left-3 bg-red-100 text-red-800 text-xs font-bold px-2.5 py-1 rounded-full">Esgotado</span>}
                        </div>
                        <div className="p-4">
                          <h3 className="font-serif text-lg leading-tight line-clamp-2">{p.name}</h3>
                          <p className="mt-1 font-bold" style={{ color: primary }}>{kz(p.price)}</p>
                          {sizes.length > 0 && <p className="text-xs text-gray-500 mt-1">{sizes.join(" · ")}</p>}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          <section className="px-6 mt-14">
            <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-4">
              {policies.map((pl) => (
                <div key={pl.title} className="bg-white rounded-2xl border border-[#EDE6DF] p-6">
                  <h3 className="font-serif text-xl mb-2">{pl.title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{pl.text}</p>
                </div>
              ))}
            </div>
            <div className="max-w-6xl mx-auto mt-6 flex flex-wrap gap-3">
              <a href={`https://wa.me/${waNumber}`} target="_blank" rel="noreferrer" className="px-6 py-3 rounded-full text-white font-bold text-sm" style={{ background: "#25D366" }}>
                Falar no WhatsApp
              </a>
              {instaUrl && (
                <a href={instaUrl} rel="noopener noreferrer" target="_blank" className="px-6 py-3 rounded-full border border-[#E5DDD6] bg-white font-bold text-sm">
                  Instagram
                </a>
              )}
            </div>
          </section>
        </>
      )}

      {/* BOTÃO DO CARRINHO */}
      <button
        type="button"
        onClick={() => setCartOpen(true)}
        className="fixed bottom-6 left-6 z-[80] px-5 py-3 rounded-full text-white font-bold shadow-2xl"
        style={{ background: primary }}
      >
        🛍️ Carrinho{count > 0 ? ` (${count})` : ""}
      </button>

      {cartOpen && <div className="fixed inset-0 z-[95] bg-black/50" onClick={() => setCartOpen(false)} />}

      <aside
        className={`fixed inset-y-0 right-0 z-[100] w-full max-w-md bg-white shadow-2xl flex flex-col transition-transform duration-300 ${cartOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="p-5 border-b flex items-center justify-between">
          <h2 className="font-serif text-2xl">O seu carrinho</h2>
          <button type="button" onClick={() => setCartOpen(false)} aria-label="Fechar" className="w-9 h-9 rounded-full bg-gray-100">✕</button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {sentLink ? (
            <div className="text-center mt-10">
              <div className="text-5xl mb-3">✅</div>
              <h3 className="font-serif text-2xl mb-2">Encomenda preparada</h3>
              <p className="text-sm text-gray-500 mb-5">Se o WhatsApp não abriu, toque no botão abaixo.</p>
              <a href={sentLink} target="_blank" rel="noreferrer" className="block py-4 rounded-full text-white font-bold" style={{ background: "#25D366" }}>
                Abrir WhatsApp
              </a>
              <button type="button" onClick={() => { setSentLink(""); setCartOpen(false); }} className="mt-4 text-sm underline text-gray-500 font-bold">
                Fechar
              </button>
            </div>
          ) : cart.length === 0 ? (
            <p className="text-center text-gray-500 mt-16">O carrinho está vazio.</p>
          ) : (
            <>
              <div className="space-y-4 mb-6">
                {cart.map((l) => (
                  <div key={l.key} className="flex gap-3 border-b border-gray-100 pb-4">
                    <div className="w-16 h-20 rounded-xl overflow-hidden bg-[#EDE6DF] shrink-0">
                      {l.imageUrl ? <img src={optImg(l.imageUrl, 200)} alt={l.name} loading="lazy" className="w-full h-full object-cover" /> : null}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm break-words">{l.name}</p>
                      <p className="text-xs text-gray-500">
                        {[l.size && `Tam: ${l.size}`, l.color && `Cor: ${l.color}`].filter(Boolean).join(" · ") || "—"}
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center border rounded-full">
                          <button type="button" onClick={() => changeQty(l.key, -1)} className="w-8 h-8">-</button>
                          <span className="w-6 text-center text-sm font-bold">{l.qty}</span>
                          <button type="button" onClick={() => changeQty(l.key, 1)} className="w-8 h-8">+</button>
                        </div>
                        <span className="font-bold text-sm" style={{ color: primary }}>{kz(l.price * l.qty)}</span>
                      </div>
                    </div>
                    <button type="button" onClick={() => changeQty(l.key, -l.qty)} aria-label="Remover" className="text-gray-400 hover:text-red-500 self-start">✕</button>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <h3 className="font-serif text-xl">Dados da encomenda</h3>
                <input className={inputCls} placeholder="Nome completo *" value={form.nome} onChange={(e) => setForm((f) => ({ ...f, nome: e.target.value }))} />
                <input className={inputCls} placeholder="Telefone / WhatsApp *" value={form.telefone} onChange={(e) => setForm((f) => ({ ...f, telefone: e.target.value }))} />
                <textarea className={inputCls} style={{ minHeight: 70 }} placeholder="Endereço de entrega (bairro, rua, casa) *" value={form.endereco} onChange={(e) => setForm((f) => ({ ...f, endereco: e.target.value }))} />
                <select className={inputCls} value={form.pagamento} onChange={(e) => setForm((f) => ({ ...f, pagamento: e.target.value }))}>
                  {PAYMENTS.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
                <textarea className={inputCls} style={{ minHeight: 60 }} placeholder="Observações" value={form.obs} onChange={(e) => setForm((f) => ({ ...f, obs: e.target.value }))} />
              </div>
            </>
          )}
        </div>

        {!sentLink && cart.length > 0 && (
          <div className="p-5 border-t bg-gray-50">
            <div className="flex justify-between font-bold text-lg mb-3">
              <span>Total</span>
              <span style={{ color: primary }}>{kz(total)}</span>
            </div>
                        <p className="text-xs text-gray-500">
              Ao enviar, aceita que os seus dados (nome, telefone e detalhes do pedido) sejam usados só para responder a este pedido. Veja a nossa <Link to={`/${slug}/privacidade`} className="underline">Política de Privacidade</Link>.
            </p>
            {formError && <p className="text-sm text-red-600 font-bold mb-3">{formError}</p>}
            <button type="button" onClick={sendOrder} className="w-full py-4 rounded-full text-white font-bold" style={{ background: "#25D366" }}>
              Enviar encomenda pelo WhatsApp
            </button>
          </div>
        )}
      </aside>
    </main>
  );
}