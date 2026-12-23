export function HowItWorks({ city }: { city: string }) {
  return (
    <section className="container today-section how" id="how" aria-labelledby="how-heading">
      <h2 id="how-heading">How Townza works</h2>
      <ol>
        <li>
          <h3>See what&apos;s going on</h3>
          <p>Events, weather, air quality and local news for {city}, sorted for today. No sign-up needed.</p>
        </li>
        <li>
          <h3>Make a plan</h3>
          <p>Save what you like. When you&apos;re ready, we link you to the organiser or venue. We don&apos;t sell tickets.</p>
        </li>
        <li>
          <h3>Tell us what we missed</h3>
          <p>Explore our forms for sharing an event, an update or your own place. We&apos;ll show you when submissions are available.</p>
        </li>
      </ol>
    </section>
  );
}
