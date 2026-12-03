import { Suspense, lazy } from "react";
import ScrollFramesHero from "../motion/ScrollFramesHero";
import ProductSwitcherHero from "../motion/ProductSwitcherHero";
import { optImg } from "../../../lib/img";

// O 3D só é descarregado quando é mesmo preciso (computador)
const FoodHero = lazy(() => import("./FoodHero"));

type Props = {
  sector: string;
  primaryColor: string;
  secondaryColor: string;
  heroImage?: string;
  experience?: string;
  frameUrl?: string;
  frameCount?: number;
  images?: string[];
};

export default function HeroScene({ sector, primaryColor, secondaryColor, heroImage, experience, frameUrl, frameCount, images }: Props) {
  const isClassic = experience === "classic";
  const heroWidth = typeof window !== "undefined" && window.innerWidth < 768 ? 900 : 1600;

  // SCROLL CINEMA: frames controlados pelo scroll
  if (experience === "scroll-cinema" && frameUrl && (frameCount || 0) > 1) {
    return <ScrollFramesHero frameUrl={frameUrl} frameCount={frameCount as number} fallbackImage={heroImage} />;
  }

  // PRODUTO SELETOR: imagens que trocam com mudança de cor
  if (experience === "product-switcher") {
    return <ProductSwitcherHero images={(images || []).map((i) => optImg(i, 1200))} primaryColor={primaryColor} secondaryColor={secondaryColor} />;
  }

  // CLASSIC (e Scroll Cinema sem frames configurados) = foto parada
  if (isClassic || experience === "scroll-cinema") {
    return (
      <div className="absolute inset-0 overflow-hidden bg-black">
        {heroImage && (
          <img src={optImg(heroImage, heroWidth)} alt="Hero Background" decoding="async" className="absolute inset-0 h-full w-full object-cover opacity-60" />
        )}
        <div className="absolute inset-0 bg-black/40" />
      </div>
    );
  }

  if (sector === "food") {
    return (
      <Suspense fallback={<div className="absolute inset-0 bg-[#1a1412]" />}>
        <FoodHero />
      </Suspense>
    );
  }

  return (
    <div className="absolute inset-0 overflow-hidden bg-black">
      {heroImage && (
        <img src={optImg(heroImage, heroWidth)} alt="Hero Background" decoding="async" className="absolute inset-0 h-full w-full object-cover opacity-60 scale-105 animate-[slow-zoom_20s_ease-in-out_infinite_alternate]" />
      )}
      <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${primaryColor}cc 0%, ${secondaryColor}66 100%)` }} />
      <div className="absolute inset-0 opacity-[0.15] mix-blend-overlay" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }} />
    </div>
  );
}