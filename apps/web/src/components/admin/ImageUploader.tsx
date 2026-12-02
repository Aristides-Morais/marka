import { useRef, useState } from "react";

type Props = {
  label?: string;
  folder?: string;
  maxFiles?: number; // quantas fotos ainda podem ser adicionadas
  multiple?: boolean;
  uploadFn?: (blob: Blob, name: string) => Promise<string>; // se existir, usa o servidor em vez do Cloudinary
  onUploaded: (urls: string[]) => void;
};

const env = (import.meta as any).env || {};
const CLOUD: string | undefined = env.VITE_CLOUDINARY_CLOUD_NAME;
const PRESET: string | undefined = env.VITE_CLOUDINARY_UPLOAD_PRESET;

// Reduz fotos grandes de telemóvel antes de enviar (só JPEG; PNG/WebP/GIF seguem originais)
async function shrink(file: File, maxSide = 2000): Promise<Blob> {
  if (file.type !== "image/jpeg" || file.size < 800 * 1024) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * scale);
    const h = Math.round(bmp.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bmp, 0, 0, w, h);
    bmp.close?.();
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.86));
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
}

async function sendCloudinary(blob: Blob, name: string, folder?: string): Promise<string> {
  const fd = new FormData();
  fd.append("file", blob, name);
  fd.append("upload_preset", PRESET as string);
  if (folder) fd.append("folder", folder);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`, { method: "POST", body: fd });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.secure_url) throw new Error(data?.error?.message || "Falha no envio");
  return String(data.secure_url).replace("/upload/", "/upload/f_auto,q_auto/");
}

export default function ImageUploader({ label = "Escolher fotos do computador", folder, maxFiles = 20, multiple = true, uploadFn, onUploaded }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0, failed: 0 });
  const [note, setNote] = useState("");
  const configured = Boolean(uploadFn) || Boolean(CLOUD && PRESET);

  async function handleFiles(list: FileList | null) {
    if (!list || list.length === 0) return;
    let files = Array.from(list).filter((f) => f.type.startsWith("image/"));
    let msg = list.length - files.length > 0 ? `${list.length - files.length} ficheiro(s) ignorado(s), não são imagens. ` : "";
    if (files.length > maxFiles) {
      msg += `Só cabem mais ${Math.max(0, maxFiles)} foto(s); as restantes foram ignoradas.`;
      files = files.slice(0, Math.max(0, maxFiles));
    }
    setNote(msg.trim());
    if (files.length === 0) return;

    setBusy(true);
    setProgress({ done: 0, total: files.length, failed: 0 });
    const results: (string | null)[] = new Array(files.length).fill(null);
    let next = 0;
    let done = 0;
    let failed = 0;

    // 3 envios de cada vez
    const worker = async () => {
      while (next < files.length) {
        const i = next++;
        try {
          if (files[i].size > 15 * 1024 * 1024) throw new Error("Foto demasiado grande");
          const blob = await shrink(files[i]);
          results[i] = uploadFn ? await uploadFn(blob, files[i].name) : await sendCloudinary(blob, files[i].name, folder);
        } catch {
          failed++;
        }
        done++;
        setProgress({ done, total: files.length, failed });
      }
    };
    await Promise.all(Array.from({ length: 3 }, worker));

    setBusy(false);
    if (inputRef.current) inputRef.current.value = "";
    const urls = results.filter((u): u is string => Boolean(u));
    if (urls.length > 0) onUploaded(urls);
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple={multiple}
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <button
        type="button"
        disabled={busy || !configured || maxFiles <= 0}
        onClick={() => inputRef.current?.click()}
        className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 px-5 py-3 rounded-xl font-bold text-sm text-white"
      >
        {busy ? `A enviar ${progress.done}/${progress.total}...` : maxFiles <= 0 ? "Limite de fotos atingido" : label}
      </button>
      {!configured && (
        <p className="text-xs text-amber-500 mt-2">
          Falta configurar o Cloudinary (VITE_CLOUDINARY_CLOUD_NAME e VITE_CLOUDINARY_UPLOAD_PRESET).
        </p>
      )}
      {note && <p className="text-xs text-zinc-500 mt-2">{note}</p>}
      {!busy && progress.failed > 0 && (
        <p className="text-xs text-red-500 mt-2">{progress.failed} foto(s) não foram enviadas. Tente outra vez.</p>
      )}
    </div>
  );
}