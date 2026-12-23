import { getCurationCity } from "@/config/curationCities";
import { isLocalSameOriginRequest } from "@/lib/curation/localRequest";
import { CurationRefreshError, refreshCityNews } from "@/lib/curation/refresh";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isLocalSameOriginRequest(request)) {
    return Response.json({ error: "This refresh endpoint is available only from the local development app." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send a valid city selection." }, { status: 400 });
  }

  const city = typeof body === "object" && body !== null && "city" in body
    ? getCurationCity(body.city)
    : undefined;
  if (!city) return Response.json({ error: "Choose one of the configured cities." }, { status: 400 });

  try {
    return Response.json(await refreshCityNews(city), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof CurationRefreshError) {
      return Response.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("Local city curation failed", error);
    return Response.json({ error: "The city refresh failed. Check the local server output and try again." }, { status: 500 });
  }
}
