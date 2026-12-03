import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../lib/prisma.js";
import { requireAuth } from "../../middleware/auth.middleware.js";

export const businessRouter = Router();

type Link = { label: string; url: string };

function findLinkUrl(links: unknown, name: string): string | null {
  const list = Array.isArray(links) ? (links as any[]) : [];
  const found = list.find((l) => String(l?.label || "").toLowerCase() === name);
  return found?.url ? String(found.url) : null;
}

// Aceita @nome, nome ou link completo e devolve sempre um link http(s) seguro
function toSocialUrl(kind: "instagram" | "facebook", raw?: string | null): string {
  const v = String(raw ?? "").trim();
  if (!v) return "";
  if (/^https?:\/\//i.test(v)) return v;
  const handle = v.replace(/^@/, "").replace(/^(www\.)?(instagram|facebook)\.com\//i, "");
  return `https://${kind}.com/${encodeURI(handle)}`;
}

function publicInfo(b: any) {
  return {
    name: b.name,
    type: b.type ?? null,
    template: b.template ?? null,
    modules: Array.isArray(b.modules) ? b.modules : ["website", "store", "booking"],
    logoUrl: b.logoUrl,
    primaryColor: b.primaryColor,
    secondaryColor: b.secondaryColor,
    accentColor: b.accentColor,
    phone: b.phone,
    feedbackPhone: b.feedbackPhone ?? null,
    address: b.address ?? null,
    storeBgColor: b.storeBgColor ?? null,
    storeBgImage: b.storeBgImage ?? null,
    storeHeroTitle: b.storeHeroTitle ?? null,
    storeHeroSubtitle: b.storeHeroSubtitle ?? null,
    storeHeroImage: b.storeHeroImage ?? null,
    bookingBgColor: b.bookingBgColor ?? null,
    bookingBgImage: b.bookingBgImage ?? null,
    fontFamily: b.fontFamily ?? null,
    heroTitle: b.heroTitle ?? null,
    heroSubtitle: b.heroSubtitle ?? null,
    mapsUrl: b.mapsUrl ?? null,
    links: Array.isArray(b.links) ? b.links : [],
    instagram: findLinkUrl(b.links, "instagram"),
    facebook: findLinkUrl(b.links, "facebook"),
    theme: b.theme && typeof b.theme === "object" ? b.theme : {},
  };
}

// Público: sem dados de pagamento
businessRouter.get("/info", (req, res) => {
  res.json(publicInfo(req.business as any));
});

// Só o administrador do negócio vê os dados de pagamento
businessRouter.get("/info/private", requireAuth, (req, res) => {
  const b = req.business as any;
  res.json({
    ...publicInfo(b),
    iban: b.iban ?? null,
    expressNumber: b.expressNumber ?? null,
    bankName: b.bankName ?? null,
  });
});

const hex = z.string().regex(/^#[0-9A-F]{6}$/i, "Cor inválida");
const colorOrEmpty = hex.or(z.literal("")).optional();
const txt = z.string().nullable().optional();

// Links: só http(s), mailto e tel (bloqueia javascript: e semelhantes)
const safeUrl = z
  .string()
  .trim()
  .min(1)
  .max(500)
  .transform((u) => (/^[a-z][a-z0-9+.-]*:/i.test(u) ? u : `https://${u.replace(/^\/+/, "")}`))
  .refine((u) => /^(https?:\/\/|mailto:|tel:)/i.test(u), "O link deve ser http(s), mailto ou tel.");

const urlOrEmpty = z.union([z.literal(""), safeUrl]).nullable().optional();

const linksSchema = z
  .array(
    z.object({
      label: z.string().trim().min(1).max(30),
      url: safeUrl,
    })
  )
  .max(12);

const animationSchema = z.object({
  enabled: z.boolean().optional(),
  experience: z.enum([
    "classic",
    "store-3d",
    "immersive",
    "beauty",
    "real-estate",
    "corporate",
    "color-theme",
    "drag-3d",
    "fade-up",
    "zoom-hero",
    "slide-cards",
    "parallax-forte",
    "scroll-cinema",
    "scroll-story",
    "product-switcher",
  ]).optional(),
  intensity: z.enum(["subtle", "normal", "bold"]).optional(),
  duration: z.number().optional(),
  stagger: z.number().optional(),
  parallax: z.boolean().optional(),
  hover: z.boolean().optional(),
  immersiveSpeed: z.number().optional(),
  immersiveZoom: z.number().optional(),
  framesUrl: z.string().optional(),
  framesCount: z.number().optional(),
  colorFlow: z.boolean().optional(),
}).passthrough();

const themeSchema = z.object({
  headerBg: colorOrEmpty,
  bannerBg: colorOrEmpty,
  cardBg: colorOrEmpty,
  titleColor: colorOrEmpty,
  subtitleColor: colorOrEmpty,
  bookingTitleColor: colorOrEmpty,
  bookingSubtitleColor: colorOrEmpty,
  headingFont: z.string().max(60).optional(),
  animation: animationSchema.optional(),
}).passthrough();

businessRouter.patch("/info", requireAuth, async (req, res, next) => {
  try {
    const schema = z.object({
      name: z.string().min(2).optional(),
      primaryColor: hex.optional(),
      logoUrl: txt,
      phone: txt,
      iban: txt,
      expressNumber: txt,
      bankName: txt,
      feedbackPhone: txt,
      address: txt,
      storeBgColor: hex.nullable().optional().or(z.literal("")),
      storeBgImage: txt,
      storeHeroTitle: txt,
      storeHeroSubtitle: txt,
      storeHeroImage: txt,
      bookingBgColor: hex.nullable().optional().or(z.literal("")),
      bookingBgImage: txt,
      fontFamily: txt,
      heroTitle: txt,
      heroSubtitle: txt,
      mapsUrl: urlOrEmpty,
      instagram: txt,
      facebook: txt,
      links: linksSchema.nullable().optional(),
      theme: themeSchema.nullable().optional(),
    });

    const data = schema.parse(req.body);

    const val = (v: string | null | undefined) =>
      v === undefined ? undefined : v || null;

    const theme = (v: string | null | undefined) =>
      v === undefined ? undefined : v || null;

    // Faz merge do tema, não apaga a animação do Super Admin
    let finalTheme: any = undefined;
    if (data.theme !== undefined && data.theme !== null) {
      const current: any = (req.business as any)?.theme && typeof (req.business as any).theme === "object"
        ? (req.business as any).theme
        : {};
      const incoming: any = data.theme ?? {};
      finalTheme = {
        ...current,
        ...incoming,
        animation: {
          ...(current.animation || {}),
          ...(incoming.animation || {}),
        },
      };
      // Se não veio animation no body, mantém a antiga intacta
      if (!incoming.animation) {
        finalTheme.animation = current.animation;
      }
    }

    // Instagram e Facebook ficam guardados na lista de links do negócio
    const currentLinks: Link[] = Array.isArray((req.business as any)?.links) ? (req.business as any).links : [];
    let nextLinks: Link[] | undefined = data.links === undefined ? undefined : data.links ?? [];
    if (data.instagram !== undefined || data.facebook !== undefined) {
      const base: Link[] = nextLinks ?? currentLinks;
      const ig = data.instagram !== undefined ? toSocialUrl("instagram", data.instagram) : findLinkUrl(base, "instagram") || "";
      const fb = data.facebook !== undefined ? toSocialUrl("facebook", data.facebook) : findLinkUrl(base, "facebook") || "";
      nextLinks = base.filter((l) => !["instagram", "facebook"].includes(String(l?.label || "").toLowerCase()));
      if (ig) nextLinks.push({ label: "Instagram", url: ig });
      if (fb) nextLinks.push({ label: "Facebook", url: fb });
    }

    const updated = await prisma.business.update({
      where: { id: req.business!.id },
      data: {
        name: data.name,
        primaryColor: data.primaryColor,
        logoUrl: val(data.logoUrl),
        phone: val(data.phone),
        iban: val(data.iban),
        expressNumber: val(data.expressNumber),
        bankName: val(data.bankName),
        feedbackPhone: val(data.feedbackPhone),
        address: val(data.address),
        storeBgColor: theme(data.storeBgColor),
        storeBgImage: theme(data.storeBgImage),
        storeHeroTitle: theme(data.storeHeroTitle),
        storeHeroSubtitle: theme(data.storeHeroSubtitle),
        storeHeroImage: theme(data.storeHeroImage),
        bookingBgColor: theme(data.bookingBgColor),
        bookingBgImage: theme(data.bookingBgImage),
        fontFamily: theme(data.fontFamily),
        heroTitle: theme(data.heroTitle),
        heroSubtitle: theme(data.heroSubtitle),
        mapsUrl: theme(data.mapsUrl),
        links: nextLinks,
        theme: finalTheme,
      } as any,
    });

    res.json(updated);
  } catch (err) {
    next(err);
  }
});