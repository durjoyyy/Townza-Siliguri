import { NextResponse, type NextRequest } from "next/server";
import { serverAuth } from "@/lib/auth/server";
import { safeDestination } from "@/lib/auth/config";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const next = safeDestination(request.nextUrl.searchParams.get("next"));
  const auth = await serverAuth();
  if (code && auth) {
    const { error } = await auth.auth.exchangeCodeForSession(code);
    if (!error) {
      const response = NextResponse.redirect(new URL(next, request.url));
      response.headers.set("Cache-Control", "private, no-store");
      return response;
    }
    console.error("Could not complete OAuth callback:", error.code);
  }
  const url = new URL("/login", request.url);
  url.searchParams.set("error", "callback");
  url.searchParams.set("next", next);
  const response = NextResponse.redirect(url);
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
