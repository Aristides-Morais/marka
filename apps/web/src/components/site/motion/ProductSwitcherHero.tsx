import { useEffect, useState } from "react";

type Props = { images: string[]; primaryColor: string; secondaryColor: string };

export default function ProductSwitcherHero({ images, primaryColor, secondaryColor }: Props) {
  const list = images.filter(Boolean).slice(0, 5);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (list.length < 2) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % list.length), 5000);
    return () => clearTimeout(t);
  }, [active, list.length]);

  const tints = [primaryColor, secondaryColor, "#2B1B3D", "#0F3D3E", "#5A2A0F"];

  if (list.length === 0) {
    return <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }} />;
  }

  return (
    <div className="absolute inset-0 overflow-hidden bg-black">
      {list.map((src, i) => (
        <img
          key={i}
          src={src}
          alt=""
          className="absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-[1400ms] ease-out"
          style={{ opacity: i === active ? 0.75 : 0, transform: i === active ? "scale(1.06)" : "scale(1)" }}
        />
      ))}
      <div
        className="absolute inset-0 mix-blend-multiply pointer-events-none transition-colors duration-[1200ms]"
        style={{ backgroundColor: tints[active % tints.length], opacity: 0.55 }}
      />
      <div className="absolute right-6 top-1/2 z-20 flex -translate-y-1/2 flex-col gap-3">
        {list.map((src, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setActive(i)}
            aria-label={`Ver ${i + 1}`}
            className="h-14 w-14 overflow-hidden rounded-full border-2 transition"
            style={{ borderColor: i === active ? "#fff" : "rgba(255,255,255,.35)", transform: i === active ? "scale(1.12)" : "scale(1)" }}
          >
            <img src={src} alt="" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}