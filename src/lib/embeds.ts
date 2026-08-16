import type { Release } from "@/lib/releases";

export const SPOTIFY_EMBED_HEIGHT = 352;
export const SOUNDCLOUD_EMBED_HEIGHT = 600;

/**
 * SoundCloud embeds ship with the platform default accent (#FF5500).
 * Swapped site-wide for a cool metallic tone (#D8DCE2) to sit visually
 * consistent with the rest of the metallic/glass system — confirmed with
 * the project owner rather than decided unilaterally.
 */
const SOUNDCLOUD_ACCENT_URL_ENCODED = "%23D8DCE2";

/**
 * Resolves a SoundCloud embed URL with the site accent and the requested
 * autoplay state. Spotify releases never go through this path — they use
 * the persistent IFrame API controller instead (see SpotifyPlayerEmbed).
 */
export function resolveSoundCloudEmbedUrl(
  release: Release,
  autoplay: boolean
): string {
  return release.embedUrl
    .replace(/color=%23[0-9a-fA-F]{6}/, `color=${SOUNDCLOUD_ACCENT_URL_ENCODED}`)
    .replace(/auto_play=(true|false)/, `auto_play=${autoplay}`);
}

/**
 * Derives a `spotify:<type>:<id>` URI (required by the IFrame API's
 * loadUri/createController) from an `open.spotify.com/embed/...` URL.
 */
export function getSpotifyUri(embedUrl: string): string {
  const match = embedUrl.match(/\/embed\/(album|track|episode|playlist)\/([A-Za-z0-9]+)/);
  if (!match) {
    throw new Error(`Could not derive a Spotify URI from ${embedUrl}`);
  }
  const [, type, id] = match;
  return `spotify:${type}:${id}`;
}
