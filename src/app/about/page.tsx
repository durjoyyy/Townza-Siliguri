import { TrainFront } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { HowItWorks } from "@/components/today/HowItWorks";
import { getSelectedCity } from "@/lib/selectedCity";

export const metadata = { title: "About Townza" };

export default async function AboutPage() {
  const city = await getSelectedCity();
  return (
    <div className="today">
      <PageHeader title={`One place for everything in ${city.name}`} icon={TrainFront}>
        <p>Townza is a free daily guide to {city.name}. It brings events, food, pubs, weather and local news together, so you don&apos;t have to check five apps and three group chats.</p>
      </PageHeader>
      <HowItWorks city={city.name} />
      <div className="section container about-grid">
        <section>
          <h2>Where our details come from</h2>
          <p>Event and place details come from public listings, and we link to the source. News is summarised from local publishers, sometimes with AI, and always links to the original story.</p>
        </section>
        <section>
          <h2>What a listing means</h2>
          <p>Listings are editorial picks, not endorsements or partnerships. Photos marked illustrative don&apos;t show the actual event or venue. Check with the organiser before you go.</p>
        </section>
        <section id="contact">
          <h2>Contact</h2>
          <p>Townza contact details are coming soon. For bookings, use the source linked on the event or venue page.</p>
        </section>
        <section id="privacy"><h2>Privacy</h2><p>Privacy policy coming soon.</p></section>
        <section id="terms"><h2>Terms</h2><p>Terms of use coming soon.</p></section>
      </div>
    </div>
  );
}
