export function getApiBaseUrl() {
  const rawBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();

  if (!rawBaseUrl) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL is required for web API calls.");
  }

  let apiBaseUrl: URL;

  try {
    apiBaseUrl = new URL(rawBaseUrl);
  } catch {
    throw new Error("NEXT_PUBLIC_API_BASE_URL must be a valid absolute URL.");
  }

  if (apiBaseUrl.protocol !== "http:" && apiBaseUrl.protocol !== "https:") {
    throw new Error("NEXT_PUBLIC_API_BASE_URL must use http or https.");
  }

  const normalizedPath =
    apiBaseUrl.pathname === "/"
      ? ""
      : apiBaseUrl.pathname.replace(/\/+$/, "");

  return `${apiBaseUrl.origin}${normalizedPath}`;
}
