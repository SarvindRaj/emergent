import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Minimal deck navigation: subtle bottom-corner arrow buttons + bottom-center dot indicator.
 */
export default function DeckNav({ index, total, onPrev, onNext }) {
  return (
    <>
      <button
        data-testid="prev-button"
        onClick={onPrev}
        disabled={index === 0}
        aria-label="Previous slide"
        className="absolute bottom-5 left-5 sm:bottom-8 sm:left-10 p-2 rounded-full text-white/40 hover:text-white/90 transition-colors disabled:opacity-15 disabled:hover:text-white/40 disabled:cursor-default"
      >
        <ChevronLeft size={26} strokeWidth={1.4} />
      </button>

      <button
        data-testid="next-button"
        onClick={onNext}
        disabled={index === total - 1}
        aria-label="Next slide"
        className="absolute bottom-5 right-5 sm:bottom-8 sm:right-10 p-2 rounded-full text-white/40 hover:text-white/90 transition-colors disabled:opacity-15 disabled:hover:text-white/40 disabled:cursor-default"
      >
        <ChevronRight size={26} strokeWidth={1.4} />
      </button>

      <div
        data-testid="progress-dots"
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2.5"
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
    </>
  );
}
