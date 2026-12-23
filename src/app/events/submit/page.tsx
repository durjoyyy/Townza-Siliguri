import type { Metadata } from "next";
import { CalendarPlus } from "lucide-react";
import { EventSubmissionForm } from "@/components/EventSubmissionForm";
import { PageHeader } from "@/components/layout/PageHeader";
import { getSelectedCity } from "@/lib/selectedCity";

export const metadata: Metadata = {
  title: "Submit an event",
  description: "Share a Siliguri event with Townza for review.",
};

export default async function SubmitEventPage() {
  const city = await getSelectedCity();
  return <>
    <PageHeader title="List an event" icon={CalendarPlus}><p>Share the full details of an event in {city.name}. We review every submission before it appears.</p></PageHeader>
    <section className="section container with-aside">
      <div><EventSubmissionForm /></div>
      <aside className="form-aside">
        <h2>What happens next</h2>
        <ol>
          <li>You send us the details.</li>
          <li>We check them with you or the source.</li>
          <li>It goes on Townza, free, where people in {city.name} are looking for plans.</li>
        </ol>
      </aside>
    </section>
  </>;
}
