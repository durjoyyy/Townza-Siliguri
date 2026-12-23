"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { TicketCard } from "@/components/TicketCard";
import { Segmented } from "@/components/ui/Segmented";
import { defaultTab, whatsOnTabs, type Ticket } from "@/lib/whatsOn";

const shown = 6;

export function WhatsOn({ tickets }: { tickets: Ticket[] }) {
  const [tab, setTab] = useState(() => defaultTab(tickets));
  const options = useMemo(() => whatsOnTabs.map(option => ({ ...option, count: tickets.filter(ticket => ticket.tabs.includes(option.id)).length })), [tickets]);
  const matching = tickets.filter(ticket => ticket.tabs.includes(tab));
  const allHref = tab === "free" ? "/events?price=free" : `/events?when=${tab}`;

  return (
    <section className="container today-section" aria-labelledby="whats-on-heading">
      <div className="today-heading">
        <h2 id="whats-on-heading">What&apos;s going on</h2>
        <Segmented label="Choose when" options={options} value={tab} onChange={setTab} />
      </div>
      {matching.length ? <ul className="tickets" key={tab}>
        {matching.slice(0, shown).map((ticket, index) => <TicketCard key={ticket.id} ticket={ticket} index={index} />)}
      </ul> : <p className="empty-state">Nothing listed here yet. Know something? <Link href="/tell-us?type=event">Tell us</Link>.</p>}
      <div className="tickets-foot">
        <p className="today-note">Plans change. Check with the organiser before you head out.</p>
        <Link className="today-more" href={matching.length > shown ? allHref : "/events"}>
          {matching.length > shown ? `See all ${matching.length}` : "All events"} <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
