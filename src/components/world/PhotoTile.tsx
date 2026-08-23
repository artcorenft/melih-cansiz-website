import { CELL_SIZE, fitPhotoToCell, type PhotoMeta } from "@/lib/world";

/**
 * A single photo on the canvas. Plain <img> (not next/image) on purpose —
 * this grid renders hundreds of tile-repeated instances at once, and a
 * lightweight CSS-only hover keeps that cheap; Framer Motion per-instance
 * overhead isn't worth it at this repetition count.
 */
export function PhotoTile({
  photo,
  x,
  y,
  onFocus,
}: {
  photo: PhotoMeta;
  x: number;
  y: number;
  onFocus: () => void;
}) {
  const { width, height } = fitPhotoToCell(photo);

  return (
    <button
      type="button"
      onClick={onFocus}
      className="group absolute flex select-none items-center justify-center overflow-visible"
      style={{ left: x, top: y, width: CELL_SIZE, height: CELL_SIZE }}
    >
      {/* pointer-events-none is the actual fix for the hover jitter bug:
          without it, this element's own (scaled, overflowing) painted area
          is what the browser hit-tests against, so as it grows past the
          button's static box the effective hover region grows with it —
          right at that moving edge, the cursor flips in and out on every
          frame of the scale transition. With pointer-events disabled here,
          only the button's own never-changing box can ever be hovered. */}
      <img
        src={`/homepage/photos/${photo.file}`}
        alt=""
        width={width}
        height={height}
        loading="lazy"
        draggable={false}
        className="pointer-events-none rounded-md object-cover shadow-[0_20px_50px_rgba(0,0,0,0.55)] transition-transform duration-300 group-hover:scale-[1.18]"
        style={{
          width,
          height,
          transitionTimingFunction: "var(--ease-fluid)",
        }}
      />
    </button>
  );
}
