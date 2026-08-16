# melih_cansiz_website — release data

This folder holds the structured release data for both personas, meant to be dropped straight into the project (e.g. as `data/farabi.json` and `data/okkhio.json`) and read by the build.

## Files
- `farabi.json` — 23 release cards, 29 songs total
- `okkhio.json` — 6 release cards, 6 songs total

## Conventions used in both files

**`index`** matches the cover image filename in `farabi_cover/` and `okkhio_cover/` (e.g. index `7` → `7.png`) — **except** see the Ok Hio warning below.

**`source`** is either `"spotify"` or `"soundcloud"`. This determines which embed player component renders: Spotify entries use the `<iframe>`-based Spotify embed, SoundCloud entries use the SoundCloud widget embed. Both are provided pre-built as `embedUrl`.

**Why some releases have one embed but multiple `tracks`:** .SIBI MORTEM, Ustukus, and Nâdan (Farabi) are Spotify EPs with 3 songs each. Rather than embedding each song separately, we embed the **album-level** Spotify player once — Spotify's own embed widget already lists and plays all songs inside it. This means one `embedUrl` per release card, and the `tracks` array is just for display (e.g. showing the tracklist as text next to the player), not for generating multiple embeds. Every other release is a true single (1 track = 1 embed).

**Duplicate tracks removed:** Farabi's SoundCloud catalog originally had 5 tracks that were either already released on Spotify (`My Murky Reds`, `Fabbrica`, `Çeşitli İlaçlar ve Dünya`, `Reiki Parşömeni ve Kamelyalar`) or reserved for a future video section (`Aries`). These are intentionally excluded from `farabi.json`. Ok Hio's SoundCloud catalog had 2 duplicates removed the same way (`Amaari`, `RAW PAP`).

**`note` field:** present only on `Flat Period EP` (Farabi, index 11) — titled like an EP but currently only shows as a single track on SoundCloud. Worth confirming with the artist before launch.

## ⚠️ Ok Hio cover file offset

`okkhio_cover/` is numbered `1.png`–`6.png` (1-indexed), while `farabi_cover/` is numbered `0.png`–`22.png` (0-indexed). To keep both JSON files using the same 0-indexed `index` field for consistency, `okkhio.json`'s `cover` field already accounts for this: `index: 0` points to `"1.png"`, not `"0.png"`.

Two ways to handle this going forward — pick one before wiring up the build:
1. **Leave the files as-is** and trust the `cover` field in `okkhio.json` (already correct).
2. **Rename the Ok Hio cover files** to `0.png`–`5.png` to match Farabi's convention, then update `okkhio.json`'s `cover` fields to drop the offset.

Either works — just don't mix conventions by assuming `index` always equals the filename number without checking this file's `cover` field directly.
