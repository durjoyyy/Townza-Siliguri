import Link from "next/link";
import type { CSSProperties } from "react";
import type { Ticket } from "@/lib/whatsOn";
import { SaveButton } from "./personal/SaveButton";

export function TicketCard({ ticket, index = 0 }: { ticket: Ticket; index?: number }) {
  return (
    <li className="ticket" data-tone={ticket.tone} style={{ "--i": index } as CSSProperties}>
      <time className="ticket-stub" dateTime={ticket.startsAt}>
        <span>{ticket.top}</span><strong className={ticket.main.length > 2 ? "ticket-word" : undefined}>{ticket.main}</strong><span>{ticket.bottom}</span>
      </time>
      <div className="ticket-body">
        <h3><Link href={`/events/${ticket.slug}`}>{ticket.title}</Link></h3>
        <p>{ticket.time && <b>{ticket.time}</b>} {ticket.place}</p>
        <p className="ticket-facts">
          {ticket.ended && <span>{ticket.ended}</span>}
          <span className={ticket.free ? "ticket-free" : undefined}>{ticket.price}</span>
          {ticket.age && <span>{ticket.age}</span>}
          <span>{ticket.category}</span>
          {ticket.sponsored && <span className="ticket-sponsored">Sponsored</span>}
        </p>
      </div>
      <SaveButton item={{ type: "event", id: ticket.id, slug: ticket.slug }} title={ticket.title} />
    </li>
  );
}
