import photoMeta from "@/data/homepage_photos.json";

export type PhotoMeta = {
  id: number;
  file: string;
  width: number;
  height: number;
};

export const WORLD_PHOTOS = photoMeta as PhotoMeta[];

/**
 * Sequential navigation order (Section 4 of SYSTEM_UPDATE_PROMPT_13.md),
 * with photo 27 included: the written sequence read "...26 -> 28..." only
 * because 27 was believed missing at the time. Since 27 exists on disk, it
 * fills its own natural numeric slot in that segment and nothing else
 * shifts. As of SYSTEM_UPDATE_PROMPT_14.md the biography no longer lives
 * inline in this sequence (see BioScreen) — this is a pure 1->45 photo
 * order for the gallery grid and lightbox navigation.
 */
function buildSequence(): PhotoMeta[] {
  const byId = new Map(WORLD_PHOTOS.map((p) => [p.id, p]));
  const items: PhotoMeta[] = [];
  for (let i = 1; i <= 45; i++) {
    const photo = byId.get(i);
    if (photo) items.push(photo);
  }
  return items;
}

export const WORLD_SEQUENCE: PhotoMeta[] = buildSequence();

/** Grid layout: fixed footprint per slot, arranged in a serpentine
 * ("worm") pattern so sequential order tracks spatial adjacency. */
export const GRID_COLUMNS = 8;
export const CELL_SIZE = 340;
export const CELL_GAP = 150;
export const PITCH = CELL_SIZE + CELL_GAP;

export type PlacedPhoto = {
  photo: PhotoMeta;
  sequenceIndex: number;
  col: number;
  row: number;
  x: number;
  y: number;
};

function serpentinePosition(index: number): { col: number; row: number } {
  const row = Math.floor(index / GRID_COLUMNS);
  const posInRow = index % GRID_COLUMNS;
  const col = row % 2 === 0 ? posInRow : GRID_COLUMNS - 1 - posInRow;
  return { col, row };
}

export const WORLD_LAYOUT: PlacedPhoto[] = WORLD_SEQUENCE.map((photo, i) => {
  const { col, row } = serpentinePosition(i);
  return {
    photo,
    sequenceIndex: i,
    col,
    row,
    x: col * PITCH,
    y: row * PITCH,
  };
});

export const GRID_ROWS = Math.ceil(WORLD_SEQUENCE.length / GRID_COLUMNS);
export const TILE_WIDTH = GRID_COLUMNS * PITCH;
export const TILE_HEIGHT = GRID_ROWS * PITCH;

/**
 * 45 photos over an 8-column serpentine grid leaves the last row's tail
 * end (row 5, columns 0-2) with no cells at all — a real, recurring empty
 * stretch every time that region of any tile-copy pans into view
 * (SYSTEM_UPDATE_PROMPT_19.md Section 1). These are purely-visual filler
 * slots reusing existing photos — they intentionally sit outside
 * WORLD_LAYOUT/WORLD_SEQUENCE so the lightbox's sequential 1->45
 * navigation stays untouched; clicking one just opens its source photo's
 * real position in that sequence.
 */
const FILLER_SLOTS: Array<{ col: number; row: number; photoId: number }> = [
  { col: 0, row: 5, photoId: 6 },
  { col: 1, row: 5, photoId: 19 },
  { col: 2, row: 5, photoId: 34 },
];

export type FillerPhoto = {
  photo: PhotoMeta;
  x: number;
  y: number;
  sourceSequenceIndex: number;
};

export const WORLD_FILLERS: FillerPhoto[] = FILLER_SLOTS.map(({ col, row, photoId }) => {
  const sourceSequenceIndex = WORLD_LAYOUT.findIndex((p) => p.photo.id === photoId);
  const photo = WORLD_PHOTOS.find((p) => p.id === photoId)!;
  return { photo, x: col * PITCH, y: row * PITCH, sourceSequenceIndex };
});

export function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

/** Fitted render size for a photo at its native aspect ratio, bounded so
 * its larger dimension equals CELL_SIZE — keeps grid spacing perfectly
 * even while every photo keeps its own real proportions. */
export function fitPhotoToCell(photo: PhotoMeta): { width: number; height: number } {
  const aspect = photo.width / photo.height;
  if (aspect >= 1) {
    return { width: CELL_SIZE, height: CELL_SIZE / aspect };
  }
  return { width: CELL_SIZE * aspect, height: CELL_SIZE };
}
