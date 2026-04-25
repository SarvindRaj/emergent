import { useCallback, useEffect, useState } from "react";
import ZenSphere from "@/components/ZenSphere";
import SlideTitle from "@/components/SlideTitle";
import SlideContent from "@/components/SlideContent";
import DeckNav from "@/components/DeckNav";

const SLIDES = [
  { kind: "title" },
  {
    kind: "content",
    label: "PROBLEM STATEMENT",
    title: "Scams look normal until the money is gone",
    subtext:
      "Fraud hides inside everyday-looking transfers. Victims rarely notice until the funds have already cleared.",
  },
  {
    kind: "content",
    label: "SOLUTION",
    title: "Verify intent before money moves",
    subtext:
      "ZenPay scores every transfer in milliseconds — quietly, before it ever leaves the wallet.",
  },
  {
    kind: "content",
    label: "IMPACT",
    title: "Fraud stopped at the source",
    subtext:
      "Fewer chargebacks. Calmer customers. Trust that compounds with every clean transaction.",
  },
  {
    kind: "content",
    label: "DEMO",
    title: "See it in motion",
    subtext: "A short walkthrough of the live decision flow.",
  },
];

export default function Deck() {
  const [index, setIndex] = useState(0);
  const total = SLIDES.length;
  const isTitle = index === 0;

  const next = useCallback(
    () => setIndex((i) => Math.min(total - 1, i + 1)),
    [total]
  );
  const prev = useCallback(() => setIndex((i) => Math.max(0, i - 1)), []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight" || e.code === "Space" || e.key === " ") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prev();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  return (
    <main
      data-testid="deck"
      className="relative h-screen w-screen overflow-hidden bg-black text-white"
    >
      {/* Persistent particle sphere — only visible on the title slide */}
      <div
        data-testid="sphere-layer"
        aria-hidden
        className="absolute inset-0 transition-opacity duration-[1100ms] ease-out"
        style={{ opacity: isTitle ? 1 : 0 }}
      >
        <ZenSphere count={480} radius={220} />
      </div>

      {/* Slides — simple opacity crossfades */}
      {SLIDES.map((s, i) => (
        <div
          key={i}
          data-testid={`slide-${i}`}
          className="absolute inset-0 transition-opacity duration-[800ms] ease-out"
          style={{
            opacity: index === i ? 1 : 0,
            pointerEvents: index === i ? "auto" : "none",
          }}
        >
          {s.kind === "title" ? (
            <SlideTitle />
          ) : (
            <SlideContent
              label={s.label}
              title={s.title}
              subtext={s.subtext}
            />
          )}
        </div>
      ))}

      <DeckNav index={index} total={total} onPrev={prev} onNext={next} />
    </main>
  );
}
