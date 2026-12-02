import { useEffect, useState } from "react";
import { apiFetch } from "../../lib/api";
import SiteExtrasFields from "./SiteExtrasFields";
import { resolveType } from "../../lib/businessTypes";

type Props = {
  slug?: string;
  onToast: (message: string, type: "success" | "error") => void;
};

export default function SiteExtrasEditor({ slug = "", onToast }: Props) {
  const [content, setContent] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
    const [bizType, setBizType] = useState("");
  useEffect(() => {
    if (!slug) return;
    apiFetch<any>("/api/v1/business/info", { skipAuth: true, tenant: slug })
      .then((b) => setBizType(resolveType(b)))
      .catch(() => {});
  }, [slug]);
  const allowBeforeAfter = ["salao", "ortodontia", "tatuador"].includes(bizType);

  useEffect(() => {
    if (!slug) return;
    let live = true;
    setLoading(true);
    setLoadError(false);
    apiFetch<any>("/api/v1/site-content", { tenant: slug })
      .then((res) => {
        if (!live) return;
        setContent(res?.content && typeof res.content === "object" ? res.content : {});
      })
      .catch(() => {
        if (live) setLoadError(true);
      })
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, [slug]);

  // Usa o mesmo upload das fotos dos produtos
  const uploadFn = async (blob: Blob, name: string) => {
    const fd = new FormData();
    fd.append("image", blob, name);
    const res = await apiFetch<{ url: string }>("/api/v1/upload", { method: "POST", body: fd, tenant: slug });
    return res.url;
  };

  async function save() {
    if (loadError) return;
    setSaving(true);
    try {
      const clean: Record<string, any> = { ...content };
      if (Array.isArray(content.events)) {
        clean.events = content.events.filter(
          (e: any) => e && (String(e.title || "").trim() || String(e.desc || "").trim() || e.image)
        );
      }
      await apiFetch("/api/v1/site-content/draft", {
        method: "PUT",
        tenant: slug,
        body: JSON.stringify({ content: clean }),
      });
      await apiFetch("/api/v1/site-content/publish", { method: "POST", tenant: slug });
      setContent(clean);
      setDirty(false);
      onToast("Guardado e publicado no site!", "success");
    } catch (err: any) {
      onToast(err?.message || "Não foi possível guardar.", "error");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="bg-white rounded-2xl border p-8 text-center text-zinc-500">A carregar...</div>;

  if (loadError) {
    return (
      <div className="bg-white rounded-2xl border p-8 text-center">
        <p className="font-semibold text-zinc-900 mb-2">Não foi possível carregar o conteúdo do site.</p>
        <p className="text-sm text-zinc-500">Recarregue a página e tente outra vez. Por segurança, não deixamos editar sem carregar o conteúdo atual.</p>
      </div>
    );
  }

  const saveBtn = (
    <button
      type="button"
      onClick={save}
      disabled={saving || !dirty}
      className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white px-6 py-3 rounded-xl font-bold text-sm"
    >
      {saving ? "A guardar..." : dirty ? "Guardar e publicar" : "Sem alterações"}
    </button>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h2 className="font-bold text-xl text-zinc-900">Conteúdo do site</h2>
          <p className="text-sm text-zinc-500">As alterações só aparecem no site depois de clicar em &quot;Guardar e publicar&quot;.</p>
        </div>
        {saveBtn}
      </div>

      <SiteExtrasFields
        theme="light"
        sections={["gallery", "events", "location"]}
        beforeAfter={allowBeforeAfter}
        content={content}
        uploadFn={uploadFn}
        onChange={(fn) => {
          setContent((cur) => ({ ...cur, ...fn(cur) }));
          setDirty(true);
        }}
      />

      <div className="flex justify-end">{saveBtn}</div>
    </div>
  );
}