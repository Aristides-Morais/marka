// Pede a foto no tamanho de que o ecrã precisa (menos dados, abre mais depressa)
export function optImg(url: string | null | undefined, width = 800): string {
  const u = String(url || "");
  if (!u) return "";
  try {
    // Cloudinary
    if (u.includes("res.cloudinary.com") && u.includes("/image/upload/")) {
      const m = u.match(/^(.*\/image\/upload\/)([^/]+)\/(.*)$/);
      if (m && /^[a-z]{1,3}_/.test(m[2])) {
        // já tem transformações: só acrescenta a largura se faltar
        if (/(^|,)w_\d+/.test(m[2])) return u;
        return `${m[1]}${m[2]},w_${width},c_limit/${m[3]}`;
      }
      return u.replace("/image/upload/", `/image/upload/f_auto,q_auto,w_${width},c_limit/`);
    }
    // Unsplash
    if (u.includes("images.unsplash.com")) {
      const url = new URL(u);
      url.searchParams.set("w", String(width));
      url.searchParams.set("q", "75");
      url.searchParams.set("auto", "format");
      if (!url.searchParams.get("fit")) url.searchParams.set("fit", "crop");
      return url.toString();
    }
  } catch {
    /* URL estranho: devolve como está */
  }
  return u;
}