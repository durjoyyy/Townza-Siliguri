export function authConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  return url && key ? { url, key } : null;
}

export function safeDestination(value: string | null | undefined) {
  if (!value || !value.startsWith("/") || value.startsWith("//") || /[\\\u0000-\u001f\u007f]/.test(value)) return "/my-townza";
  const url = new URL(value, "https://townza.invalid");
  return url.origin === "https://townza.invalid" ? `${url.pathname}${url.search}${url.hash}` : "/my-townza";
}

export function indianPhone(value: string) {
  const digits = value.replace(/\s/g, "");
  return /^[6-9]\d{9}$/.test(digits) ? `+91${digits}` : null;
}
