export function isLocalSameOriginRequest(request: Request): boolean {
  if (process.env.NODE_ENV !== "development") return false;

  const requestUrl = new URL(request.url);
  const hostname = requestUrl.hostname.replace(/^\[|\]$/g, "");
  if (!["localhost", "127.0.0.1", "::1"].includes(hostname)) return false;

  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).origin === requestUrl.origin;
  } catch {
    return false;
  }
}
