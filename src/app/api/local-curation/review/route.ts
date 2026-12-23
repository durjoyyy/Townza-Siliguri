import { getCurationCity } from "@/config/curationCities";
import { reviewCurationNews } from "@/lib/curation/database";
import { isLocalSameOriginRequest } from "@/lib/curation/localRequest";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isLocalSameOriginRequest(request)) {
    return Response.json({ error: "Review is available only from the local development app." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send a valid review decision." }, { status: 400 });
  }

  if (typeof body !== "object" || body === null || !("city" in body) || !("id" in body) || !("decision" in body)) {
    return Response.json({ error: "Send a valid review decision." }, { status: 400 });
  }
  const city = getCurationCity(body.city);
  const decision = body.decision;
  if (!city || typeof body.id !== "string" || !/^[a-zA-Z0-9_-]{1,128}$/.test(body.id)
    || (decision !== "approved" && decision !== "rejected" && decision !== "pending")) {
    return Response.json({ error: "Send a valid city, story, and review decision." }, { status: 400 });
  }
  if (decision === "approved" && (!("confirmed" in body) || body.confirmed !== true)) {
    return Response.json({ error: "Check the original article and confirm the summary before approving." }, { status: 400 });
  }

  try {
    const now = new Date();
    const since = new Date(now.getTime() - 72 * 60 * 60 * 1000).toISOString();
    const updated = reviewCurationNews(city.slug, body.id, decision, now.toISOString(), since);
    if (!updated) {
      return Response.json({ error: "This story has changed, expired, or was already reviewed. Reload the page." }, { status: 409 });
    }
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Could not save local curation review", error);
    return Response.json({ error: "Could not save the review. Check the local server output." }, { status: 500 });
  }
}
