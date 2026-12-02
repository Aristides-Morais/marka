import { useState } from "react";
import ImageUploader from "./ImageUploader";

type Section = "gallery" | "events" | "location" | "social";
type Patch = Record<string, unknown>;

type Props = {
  content: Record<string, any>;
  onChange: (fn: (current: Record<string, any>) => Patch) => void;
  sections: Section[];
  theme?: "light" | "dark";
  uploadFn?: (blob: Blob, name: string) => Promise<string>;
  folder?: string;
    beforeAfter?: boolean;
};

const MAX_GALLERY = 40;
const thumbOf = (item: any): string =>
  typeof item === "string" ? item : item?.image || item?.after || item?.before || "";
const asList = (v: unknown): any[] => (Array.isArray(v) ? v : []);

export default function SiteExtrasFields({ content, onChange, sections, theme = "light", uploadFn, folder, beforeAfter = false }: Props) {
  const dark = theme === "dark";
  const [pair, setPair] = useState({ before: "", after: "", title: "" });

  const cls = {
    card: dark
      ? "rounded-2xl border border-zinc-700 bg-zinc-950 p-5 md:p-6 space-y-4 mt-6"
      : "rounded-2xl border bg-white p-5 md:p-6 space-y-4 shadow-sm",
    title: dark ? "text-xl font-bold text-white" : "text-lg font-bold text-zinc-900",
    muted: dark ? "text-sm text-zinc-400 mt-1" : "text-sm text-zinc-500 mt-1",
    label: dark ? "block text-xs text-zinc-400 mb-1" : "block text-sm font-medium text-zinc-700 mb-1",
    input: dark
      ? "w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-white text-sm"
      : "w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm bg-white",
    item: dark
      ? "border border-zinc-800 rounded-xl p-4 space-y-3 bg-zinc-900/40"
      : "border rounded-xl p-4 space-y-3 bg-zinc-50",
    thumb: dark ? "relative rounded-xl overflow-hidden border border-zinc-800 bg-zinc-900" : "relative rounded-xl overflow-hidden border bg-white",
    ghost: dark ? "text-xs font-bold text-zinc-300 hover:text-white" : "text-xs font-bold text-zinc-600 hover:text-zinc-900",
    danger: "text-xs font-bold text-red-500 hover:text-red-400",
  };

  const gallery = asList(content.gallery);
  const events = asList(content.events);
  const loc: Record<string, any> = content.location && typeof content.location === "object" ? content.location : {};
  const social: Record<string, any> = content.social && typeof content.social === "object" ? content.social : {};
  const setSocial = (p: Record<string, any>) =>
    onChange((cur) => ({
      social: { ...(cur.social && typeof cur.social === "object" ? cur.social : {}), ...p },
    }));

  // ---------- GALERIA ----------
  const addPhotos = (urls: string[]) =>
    onChange((cur) => ({ gallery: [...asList(cur.gallery), ...urls] }));
  const makeMain = (i: number) =>
    onChange((cur) => {
      const g = [...asList(cur.gallery)];
      const [it] = g.splice(i, 1);
      g.unshift(it);
      return { gallery: g };
    });
  const removePhoto = (i: number) =>
    onChange((cur) => ({ gallery: asList(cur.gallery).filter((_, k) => k !== i) }));
  const setCategory = (i: number, category: string) =>
    onChange((cur) => {
      const g = [...asList(cur.gallery)];
      const it = g[i];
      const obj: Record<string, any> = typeof it === "string" ? { image: it } : { ...(it || {}) };
      obj.category = category;
      g[i] = obj;
      return { gallery: g };
    });
  const addPair = () => {
    if (!pair.before || !pair.after) return;
    const item = { before: pair.before, after: pair.after, title: pair.title.trim() || "Antes & Depois" };
    onChange((cur) => ({ gallery: [...asList(cur.gallery), item] }));
    setPair({ before: "", after: "", title: "" });
  };

  // ---------- NOVIDADES ----------
  const addEvent = () =>
    onChange((cur) => ({ events: [...asList(cur.events), { title: "", date: "", desc: "", image: "" }] }));
  const setEvent = (i: number, p: Record<string, any>) =>
    onChange((cur) => {
      const list = [...asList(cur.events)];
      list[i] = { ...(list[i] || {}), ...p };
      return { events: list };
    });
  const moveUp = (i: number) =>
    onChange((cur) => {
      const list = [...asList(cur.events)];
      if (i < 1 || i >= list.length) return { events: list };
      [list[i - 1], list[i]] = [list[i], list[i - 1]];
      return { events: list };
    });
  const removeEvent = (i: number) =>
    onChange((cur) => ({ events: asList(cur.events).filter((_, k) => k !== i) }));

  // ---------- LOCALIZAÇÃO ----------
  const setLoc = (p: Record<string, any>) =>
    onChange((cur) => ({
      location: { ...(cur.location && typeof cur.location === "object" ? cur.location : {}), ...p },
    }));

  return (
    <div className="space-y-6">
              {sections.includes("social") && (
        <section className={cls.card}>
          <div>
            <h3 className={cls.title}>Redes sociais</h3>
            <p className={cls.muted}>Cole o link ou só o nome de utilizador (ex.: @o_seu_negocio). Aparecem no fim do site.</p>
          </div>
          <div>
            <label className={cls.label}>Instagram</label>
            <input value={String(social.instagram || "")} onChange={(e) => setSocial({ instagram: e.target.value })} placeholder="https://instagram.com/o-seu-negocio" className={cls.input} />
          </div>
          <div>
            <label className={cls.label}>Facebook</label>
            <input value={String(social.facebook || "")} onChange={(e) => setSocial({ facebook: e.target.value })} placeholder="https://facebook.com/o-seu-negocio" className={cls.input} />
          </div>
        </section>
      )}
      {sections.includes("gallery") && (
        <section className={cls.card}>
          <div>
            <h3 className={cls.title}>Galeria de fotos</h3>
            <p className={cls.muted}>
              Escolha várias fotos do computador de uma só vez (até {MAX_GALLERY}). A primeira é a foto principal do site.
              Enquanto não adicionar fotos, o site pode mostrar fotos de exemplo; ao adicionar, passam a valer só as suas.
            </p>
          </div>

          <ImageUploader folder={folder} uploadFn={uploadFn} maxFiles={MAX_GALLERY - gallery.length} onUploaded={addPhotos} />

          {gallery.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {gallery.map((item, i) => {
                const isPair = typeof item === "object" && item && item.before && item.after;
                return (
                  <div key={i} className={cls.thumb}>
                    {thumbOf(item) ? (
                      <img src={thumbOf(item)} alt="" className="h-28 w-full object-cover" />
                    ) : (
                      <div className="h-28 grid place-items-center text-xs text-zinc-500">Sem imagem</div>
                    )}
                    {i === 0 && (
                      <span className="absolute left-2 top-2 text-[10px] font-bold bg-emerald-600 text-white px-2 py-0.5 rounded-full">
                        Principal
                      </span>
                    )}
                    {isPair && (
                      <span className="absolute right-2 top-2 text-[10px] font-bold bg-black/70 text-white px-2 py-0.5 rounded-full">
                        Antes/Depois
                      </span>
                    )}
                    <div className="p-2 space-y-2">
                      {!isPair && (
                        <input
                          value={typeof item === "object" && item ? String(item.category || "") : ""}
                          onChange={(e) => setCategory(i, e.target.value)}
                          placeholder="Estilo / categoria"
                          className={`${cls.input} !py-1.5 !text-xs`}
                        />
                      )}
                      <div className="flex justify-between">
                        {i !== 0 ? (
                          <button type="button" onClick={() => makeMain(i)} className="text-xs font-bold text-emerald-600 hover:text-emerald-500">
                            Tornar principal
                          </button>
                        ) : (
                          <span />
                        )}
                        <button type="button" onClick={() => removePhoto(i)} className={cls.danger}>
                          Remover
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className={`${cls.item} ${beforeAfter ? "" : "hidden"}`}>
            <div>
              <h4 className={dark ? "font-bold text-white" : "font-bold text-zinc-900"}>Par Antes &amp; Depois</h4>
              <p className={cls.muted}>Para salão, ortodontia e tatuagens com cobertura. Escolha uma foto de cada.</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <ImageUploader
                  multiple={false}
                  maxFiles={1}
                  label={pair.before ? "Trocar ANTES" : "Foto ANTES"}
                  folder={folder}
                  uploadFn={uploadFn}
                  onUploaded={(u) => setPair((p) => ({ ...p, before: u[0] }))}
                />
                {pair.before && <img src={pair.before} alt="" className="mt-2 h-24 w-full object-cover rounded-lg" />}
              </div>
              <div>
                <ImageUploader
                  multiple={false}
                  maxFiles={1}
                  label={pair.after ? "Trocar DEPOIS" : "Foto DEPOIS"}
                  folder={folder}
                  uploadFn={uploadFn}
                  onUploaded={(u) => setPair((p) => ({ ...p, after: u[0] }))}
                />
                {pair.after && <img src={pair.after} alt="" className="mt-2 h-24 w-full object-cover rounded-lg" />}
              </div>
            </div>
            <input
              value={pair.title}
              onChange={(e) => setPair((p) => ({ ...p, title: e.target.value }))}
              placeholder="Título (ex.: Alinhamento, Cobertura de braço)"
              className={cls.input}
            />
            <button
              type="button"
              disabled={!pair.before || !pair.after}
              onClick={addPair}
              className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 px-5 py-2.5 rounded-xl font-bold text-sm text-white"
            >
              Adicionar par à galeria
            </button>
          </div>
        </section>
      )}

      {sections.includes("events") && (
        <section className={cls.card}>
          <div>
            <h3 className={cls.title}>Novidades / Eventos / Promoções</h3>
            <p className={cls.muted}>
              Aparecem na página de eventos ou novidades do site, com foto, data e texto. Sem nenhuma, a página mostra uma mensagem de &quot;em breve&quot;.
            </p>
          </div>

          {events.map((ev, i) => (
            <div key={i} className={cls.item}>
              <div className="flex items-center justify-between">
                <span className={dark ? "text-sm font-bold text-white" : "text-sm font-bold text-zinc-900"}>Novidade {i + 1}</span>
                <div className="flex gap-4">
                  {i > 0 && (
                    <button type="button" onClick={() => moveUp(i)} className={cls.ghost}>
                      ↑ Subir
                    </button>
                  )}
                  <button type="button" onClick={() => removeEvent(i)} className={cls.danger}>
                    Remover
                  </button>
                </div>
              </div>

              <div>
                <label className={cls.label}>Título</label>
                <input value={String(ev?.title || "")} onChange={(e) => setEvent(i, { title: e.target.value })} placeholder="Ex.: Nova coleção, Promoção de dezembro" className={cls.input} />
              </div>
              <div>
                <label className={cls.label}>Data ou quando acontece</label>
                <input value={String(ev?.date || "")} onChange={(e) => setEvent(i, { date: e.target.value })} placeholder="Ex.: 15 de dezembro, Todas as sextas" className={cls.input} />
              </div>
              <div>
                <label className={cls.label}>Descrição</label>
                <textarea rows={3} value={String(ev?.desc || "")} onChange={(e) => setEvent(i, { desc: e.target.value })} className={cls.input} />
              </div>
              <div>
                <label className={cls.label}>Foto</label>
                {ev?.image && <img src={String(ev.image)} alt="" className="mb-2 h-32 w-full max-w-xs object-cover rounded-lg" />}
                <div className="flex flex-wrap items-center gap-3">
                  <ImageUploader
                    multiple={false}
                    maxFiles={1}
                    label={ev?.image ? "Trocar foto" : "Escolher foto do computador"}
                    folder={folder}
                    uploadFn={uploadFn}
                    onUploaded={(u) => setEvent(i, { image: u[0] })}
                  />
                  {ev?.image && (
                    <button type="button" onClick={() => setEvent(i, { image: "" })} className={cls.danger}>
                      Tirar foto
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          <button type="button" onClick={addEvent} className="bg-emerald-600 hover:bg-emerald-700 px-5 py-3 rounded-xl font-bold text-sm text-white">
            + Adicionar novidade
          </button>
        </section>
      )}

      {sections.includes("location") && (
        <section className={cls.card}>
          <div>
            <h3 className={cls.title}>Localização</h3>
            <p className={cls.muted}>
              O telefone e o email vêm do Perfil do negócio. Aqui define a morada, o horário e o mapa da página &quot;Localização&quot;.
            </p>
          </div>

          <div>
            <label className={cls.label}>Morada (pode usar várias linhas)</label>
            <textarea
              rows={3}
              value={String(loc.address || "")}
              onChange={(e) => setLoc({ address: e.target.value })}
              placeholder={"Rua, nº, bairro\nLuanda, Angola"}
              className={cls.input}
            />
          </div>
          <div>
            <label className={cls.label}>Horário (uma linha por dia ou intervalo)</label>
            <textarea
              rows={4}
              value={String(loc.hours || "")}
              onChange={(e) => setLoc({ hours: e.target.value })}
              placeholder={"Segunda a Sexta: 08h - 18h\nSábado: 09h - 14h\nDomingo: fechado"}
              className={cls.input}
            />
          </div>
          <div>
            <label className={cls.label}>Link do Google Maps (opcional)</label>
            <input
              value={String(loc.mapsLink || "")}
              onChange={(e) => setLoc({ mapsLink: e.target.value })}
              placeholder="https://maps.app.goo.gl/..."
              className={cls.input}
            />
            <p className={cls.muted}>No Google Maps, carregue em Partilhar e copie o link. Sem link, o mapa usa a morada.</p>
          </div>
          <div>
            <label className={cls.label}>Foto do topo da página</label>
            {loc.image && <img src={String(loc.image)} alt="" className="mb-2 h-32 w-full max-w-xs object-cover rounded-lg" />}
            <div className="flex flex-wrap items-center gap-3">
              <ImageUploader
                multiple={false}
                maxFiles={1}
                label={loc.image ? "Trocar foto" : "Escolher foto do computador"}
                folder={folder}
                uploadFn={uploadFn}
                onUploaded={(u) => setLoc({ image: u[0] })}
              />
              {loc.image && (
                <button type="button" onClick={() => setLoc({ image: "" })} className={cls.danger}>
                  Tirar foto
                </button>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}