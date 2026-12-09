/**
 * Builds the ordered list of thumbnail sources for a video. YouTube only
 * guarantees `mqdefault.jpg`, so a `maxresdefault.jpg` that does not exist
 * falls back to the 16:9 `mqdefault`, then to the 4:3 `hqdefault`, and finally
 * to the rendered placeholder when every source is missing.
 */
export function videoThumbnailCandidates(
  src: string | null | undefined,
): string[] {
  const trimmed = src?.trim();
  if (!trimmed) return [];

  const list = [trimmed];
  const match = trimmed.match(/\/vi\/([A-Za-z0-9_-]+)\//);
  if (match) {
    for (const variant of ["mqdefault", "hqdefault"]) {
      const candidate = `https://i.ytimg.com/vi/${match[1]}/${variant}.jpg`;
      if (!list.includes(candidate)) list.push(candidate);
    }
  }

  return list.filter((value) => value.length > 0);
}
