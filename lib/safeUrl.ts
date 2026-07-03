export function isSafeUrl(url: string) {
  if (!url) return false;
  if (url.startsWith("/") || url.startsWith("#")) return true;
  try {
    return ["http:", "https:"].includes(new URL(url).protocol);
  } catch {
    return false;
  }
}
