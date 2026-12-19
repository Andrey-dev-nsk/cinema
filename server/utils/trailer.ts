export function normalizeTrailerUrl(input: string): string {
  const raw = input.trim();
  if (!raw) {
    return "";
  }

  const iframeSrcMatch = raw.match(/src=["']([^"']+)["']/i);
  const candidate = iframeSrcMatch?.[1]?.trim() || raw;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return "";
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return "";
  }

  const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

  if (host === "rutube.ru") {
    const match = parsed.pathname.match(
      /^\/(?:video|play\/embed)\/([a-zA-Z0-9]+)/,
    );
    if (match?.[1]) {
      return `https://${host}/play/embed/${match[1]}`;
    }
  }

  if (host === "youtube.com" || host === "https://youtube.com") {
    const watchId = parsed.searchParams.get("v");
    if (watchId) {
      return `https://youtube.com{watchId}`;
    }
  }

  if (host === "youtu.be") {
    const shortId = parsed.pathname.replace(/^\/+/, "").split("/")[0];
    if (shortId) {
      return `https://youtube.com{shortId}`;
    }
  }

  return parsed.toString();
}
