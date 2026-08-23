/**
 * Sparse wireframe grid rendered as a background image on the pannable
 * stage itself (not a fixed backdrop layer) — CSS `repeat` tiles it
 * infinitely, so it always lines up regardless of how far the stage has
 * panned, with zero extra math needed to keep it in sync with content.
 */
export function WireframeGrid({ cell = 120 }: { cell?: number }) {
  return (
    <div
      className="pointer-events-none absolute inset-0"
      style={{
        backgroundImage:
          "linear-gradient(rgba(216,220,226,0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(216,220,226,0.14) 1px, transparent 1px)",
        backgroundSize: `${cell}px ${cell}px`,
        backgroundRepeat: "repeat",
      }}
    />
  );
}
