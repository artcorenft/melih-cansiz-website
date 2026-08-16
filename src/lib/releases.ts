import farabiData from "@/data/farabi.json";
import okkhioData from "@/data/okkhio.json";
import mixMasterRaw from "@/data/mix_master.json";
import collaborationRaw from "@/data/collaboration.json";
import djPerformanceRaw from "@/data/dj_performance.json";
import postProductionRaw from "@/data/post_production.json";

export type Source = "spotify" | "soundcloud" | "youtube" | "linkedin";

export type Release = {
  index: number;
  cover: string;
  title: string;
  source: Source;
  embedUrl: string;
  type?: string;
  tracks?: string[];
  embedType?: "track" | "album" | "youtube" | "linkedin";
  embedWidth?: number;
  embedHeight?: number;
  permalink?: string;
  credit?: string;
  note?: string;
};

export type PersonaData = {
  persona: string;
  coverFolder: string;
  totalCards: number;
  totalSongs: number;
  releases: Release[];
};

export type PersonaSlug =
  | "farabi"
  | "okkhio"
  | "mix-mastering"
  | "collaboration"
  | "dj-performance"
  | "post-production";

type SimpleRawRelease = {
  index: number;
  cover: string;
  title: string;
  embedType: "track" | "album" | "youtube";
  embedUrl: string;
};

type SimpleRawData = {
  section: string;
  coverFolder: string;
  totalCards: number;
  releases: SimpleRawRelease[];
};

/**
 * Some sections' JSON (Mix & Mastering, Collaboration, DJ Performance) has
 * no `source` field — every entry in a given section shares one source
 * (all-Spotify or all-YouTube), differentiated only by `embedType`.
 * Normalize into the same shape the rest of the system already reads.
 */
function normalizeSimpleSection(data: SimpleRawData, source: Source): PersonaData {
  return {
    persona: data.section,
    coverFolder: data.coverFolder,
    totalCards: data.totalCards,
    totalSongs: data.totalCards,
    releases: data.releases.map((r) => ({
      index: r.index,
      cover: r.cover,
      title: r.title,
      source,
      embedType: r.embedType,
      embedUrl: r.embedUrl,
    })),
  };
}

type PostProductionRawRelease = {
  index: number;
  title: string;
  embedType: "linkedin" | "youtube";
  embedUrl: string;
  embedWidth?: number;
  embedHeight?: number;
};

type PostProductionRawData = {
  section: string;
  totalCards: number;
  releases: PostProductionRawRelease[];
};

/**
 * Post Production's JSON has neither a top-level `coverFolder` nor a
 * per-entry `cover` field (unlike every other section) — covers are
 * confirmed to just be `${index}.png`, matched directly. Source is mixed
 * per-entry here (linkedin vs youtube), derived from `embedType`.
 */
function normalizePostProduction(data: PostProductionRawData): PersonaData {
  return {
    persona: data.section,
    coverFolder: "post-production",
    totalCards: data.totalCards,
    totalSongs: data.totalCards,
    releases: data.releases.map((r) => ({
      index: r.index,
      cover: `${r.index}.png`,
      title: r.title,
      source: r.embedType === "youtube" ? "youtube" : "linkedin",
      embedType: r.embedType,
      embedUrl: r.embedUrl,
      embedWidth: r.embedWidth,
      embedHeight: r.embedHeight,
    })),
  };
}

const RAW: Record<PersonaSlug, PersonaData> = {
  farabi: farabiData as PersonaData,
  okkhio: okkhioData as PersonaData,
  "mix-mastering": normalizeSimpleSection(
    mixMasterRaw as SimpleRawData,
    "spotify"
  ),
  collaboration: normalizeSimpleSection(
    collaborationRaw as SimpleRawData,
    "spotify"
  ),
  "dj-performance": normalizeSimpleSection(
    djPerformanceRaw as SimpleRawData,
    "youtube"
  ),
  "post-production": normalizePostProduction(
    postProductionRaw as PostProductionRawData
  ),
};

/** Spotify releases first (in JSON order), then SoundCloud, then anything
 * else (YouTube/LinkedIn) in their original JSON order. */
export function getOrderedReleases(slug: PersonaSlug): Release[] {
  const releases = RAW[slug].releases;
  const spotify = releases.filter((r) => r.source === "spotify");
  const soundcloud = releases.filter((r) => r.source === "soundcloud");
  const rest = releases.filter(
    (r) => r.source !== "spotify" && r.source !== "soundcloud"
  );
  return [...spotify, ...soundcloud, ...rest];
}

export function getCoverPath(slug: PersonaSlug, release: Release): string {
  return `/covers/${slug}/${release.cover}`;
}

export const PERSONA_LABEL: Record<PersonaSlug, string> = {
  farabi: "Farabi",
  okkhio: "OKKHIO",
  "mix-mastering": "Mix & Mastering",
  collaboration: "Collaboration",
  "dj-performance": "DJ Performance",
  "post-production": "Post Production",
};
