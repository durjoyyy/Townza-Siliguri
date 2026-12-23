import { NextResponse, type NextRequest } from "next/server";
import { isAuthSessionMissingError } from "@supabase/supabase-js";
import { serverAuth } from "@/lib/auth/server";
import { validateEventSubmission } from "@/lib/eventSubmission";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send valid JSON event details." }, { status: 400 });
  }

  const validated = validateEventSubmission(body);
  if (!validated.ok) return NextResponse.json({ error: validated.error }, { status: 400 });

  const auth = await serverAuth();
  if (!auth) {
    return NextResponse.json({ error: "Event submissions are unavailable until Supabase is configured." }, { status: 503 });
  }

  const { data: { user }, error: authError } = await auth.auth.getUser();
  if (authError) {
    if (isAuthSessionMissingError(authError)) {
      return NextResponse.json({ error: "Sign in before submitting an event." }, { status: 401 });
    }
    console.error("Could not verify event submitter", authError.code);
    return NextResponse.json({ error: "We could not verify your sign-in. Please sign in again and retry." }, { status: 503 });
  }
  if (!user) return NextResponse.json({ error: "Sign in before submitting an event." }, { status: 401 });

  const { data, error } = await auth.from("event_submissions").insert({
    submitted_by: user.id,
    title: validated.data.title,
    description: validated.data.description,
    category: validated.data.category,
    venue: validated.data.venue,
    address: validated.data.address,
    starts_on: validated.data.startDate,
    ends_on: validated.data.endDate,
    organizer: validated.data.organizer || null,
    price_label: validated.data.priceLabel || null,
    source_url: validated.data.sourceUrl,
    ticket_url: validated.data.ticketUrl || null,
    status: "pending",
  }).select("id").single();

  if (error || !data) {
    console.error("Could not persist event submission", error?.code ?? "missing-row");
    return NextResponse.json({ error: "We could not save this submission. Please try again." }, { status: 500 });
  }

  return NextResponse.json({ id: data.id, message: "Your event was submitted for review." }, { status: 201 });
}
