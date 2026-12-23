import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Megaphone } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { TipForm } from "@/components/TipForm";
import { getTipKind, tipKinds } from "@/lib/cityTips";
import { getSelectedCity } from "@/lib/selectedCity";
import type { StoredTip } from "@/lib/tipStore";

export const runtime = "nodejs";
export const metadata: Metadata = { title: "Tell us", description: "Share an event, a local update or a place with Townza." };

export default async function TellUsPage({ searchParams }: { searchParams: Promise<{ type?: string | string[] }> }) {
  await connection();
  const { type } = await searchParams;
  const city = await getSelectedCity();
  const kind = getTipKind(Array.isArray(type) ? type[0] : type);
  const open = process.env.NODE_ENV === "development";
  let tips: StoredTip[] = [];
  let inboxError = "";
  if (open) {
    try {
      const { getRecentTips } = await import("@/lib/tipStore");
      tips = getRecentTips();
    } catch (error) {
      console.error("Could not read local tips", error);
      inboxError = "The local tips inbox could not be opened. Check the server output.";
    }
  }
  const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: city.timeZone });

  return <>
    <PageHeader title="Know something we don't?" icon={Megaphone}>
      <p>Gigs, melas, matches, closed roads, new cafés. Share what&apos;s happening in {city.name}.</p>
    </PageHeader>
    <div className="section container with-aside">
      <div>
      <TipForm key={kind} initialKind={kind} submissionsAvailable={open} />
      <p>Have a ticket link and full details? <Link className="text-link" href="/events/submit">Use the detailed event form</Link></p>
      {open && <details className="tip-inbox">
        <summary>Tips inbox ({tips.length}), only visible on your computer</summary>
        {inboxError && <p className="auth-error" role="alert">{inboxError}</p>}
        {tips.length ? <ul>{tips.map(tip => (
          <li key={tip.id}>
            <strong>{tip.what}</strong>
            <span>{[tipKinds.find(option => option.id === tip.kind)?.label, tip.where, tip.when].filter(Boolean).join(" · ")}</span>
            <span>{tip.contact} · {date.format(new Date(tip.createdAt))}</span>
          </li>
        ))}</ul> : !inboxError && <p>No tips yet.</p>}
      </details>}
      </div>
      <aside className="form-aside">
        {open ? <>
          <h2>What happens next</h2>
          <ol>
            <li>You send us the details.</li>
            <li>We can check them with you or the source.</li>
            <li>Suitable updates can be listed for free.</li>
          </ol>
        </> : <>
          <h2>Suggestions are coming soon</h2>
          <p>Explore the form now. We&apos;ll need to set up secure storage before we can accept your suggestions.</p>
        </>}
      </aside>
    </div>
  </>;
}
