import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Minimal deck navigation.
 * Prev / dots / Next sit together in the bottom center for reliable click access
 * (the corner area can be obscured by external overlays in some environments).
 */
export default function DeckNav({ index, total, onPrev, onNext }) {
  return (
    <div
      data-testid="deck-nav"
      className="absolute bottom-7 left-1/2 -translate-x-1/2 flex items-center gap-5 sm:gap-6 z-50"
    >
      <button
        data-testid="prev-button"
        onClick={onPrev}
        disabled={index === 0}
        aria-label="Previous slide"
        className="p-2 rounded-full text-white/45 hover:text-white transition-colors disabled:opacity-15 disabled:hover:text-white/45 disabled:cursor-default"
      >
        <ChevronLeft size={22} strokeWidth={1.6} />
      </button>

      <div
        data-testid="progress-dots"
        className="flex items-center gap-2.5"
      >
        {Array.from({ length: total }).map((_, i) => (
          <span
            key={i}
            data-testid={`progress-dot-${i}`}
            className={`block rounded-full transition-all duration-500 ease-out ${
              i === index ? "w-2 h-2 bg-white" : "w-1.5 h-1.5 bg-white/25"
            }`}
          />
        ))}
      </div>

      <button
        data-testid="next-button"
        onClick={onNext}
        disabled={index === total - 1}
        aria-label="Next slide"
        className="p-2 rounded-full text-white/45 hover:text-white transition-colors disabled:opacity-15 disabled:hover:text-white/45 disabled:cursor-default"
      >
        <ChevronRight size={22} strokeWidth={1.6} />
      </button>
    </div>
  );
}
