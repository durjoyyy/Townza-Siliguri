import { validateTip } from "@/lib/cityTips";
import { isLocalSameOriginRequest } from "@/lib/curation/localRequest";
import { getSelectedCity } from "@/lib/selectedCity";

export const runtime = "nodejs";

export async function POST(request: Request) {
  // Tips hold contact details, so they stay local until a production store with spam protection exists.
  if (!isLocalSameOriginRequest(request)) {
    return Response.json({ error: "Tips aren't open yet. Please check back soon." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Fill in the form and try again." }, { status: 400 });
  }
  const tip = validateTip(body);
  if (!tip.ok) return Response.json({ error: tip.error }, { status: 400 });

  try {
    const { saveTip } = await import("@/lib/tipStore");
    saveTip((await getSelectedCity()).slug, tip.data, new Date().toISOString());
    return Response.json({ message: "Tip saved." }, { status: 201 });
  } catch (error) {
    console.error("Could not save tip", error);
    return Response.json({ error: "We couldn't save that. Try again." }, { status: 500 });
  }
}
