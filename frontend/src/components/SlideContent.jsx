/**
 * Generic content slide layout: small label, heading, optional subtext,
 * and a large empty centered media placeholder reserved for future content.
 * Pure black background, white type, opacity-fade only.
 */
export default function SlideContent({ label, title, subtext }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center px-6 sm:px-12 lg:px-20 pt-16 pb-24">
      {/* heading area */}
      <header className="w-full max-w-5xl text-center">
        <p
          data-testid="slide-label"
          className="text-[11px] sm:text-xs tracking-[0.5em] uppercase text-white/45"
          style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
        >
          {label}
        </p>
        <h2
          data-testid="slide-title"
          className="mt-6 text-3xl sm:text-4xl lg:text-5xl text-white font-light leading-tight"
          style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
        >
          {title}
        </h2>
        {subtext ? (
          <p
            data-testid="slide-subtext"
            className="mt-5 text-sm sm:text-base text-white/55 max-w-2xl mx-auto leading-relaxed"
            style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
          >
            {subtext}
          </p>
        ) : null}
      </header>

      {/* Reserved empty media area — no inner visuals on purpose */}
      <div className="flex-1 w-full max-w-5xl mt-10 flex items-center justify-center">
        <div
          data-testid="media-placeholder"
          className="w-full h-full max-h-[58vh] aspect-video rounded-md border border-white/10"
        />
      </div>
    </div>
  );
}
