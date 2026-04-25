import ZenSphere from "@/components/ZenSphere";

/**
 * Minimal title slide: pure black canvas with the zen particle sphere.
 * No text, no UI — per spec.
 */
export default function TitleSlide() {
  return (
    <section
      data-testid="title-slide"
      className="relative h-screen w-screen overflow-hidden bg-black"
    >
      <ZenSphere count={480} radius={220} />
    </section>
  );
}
