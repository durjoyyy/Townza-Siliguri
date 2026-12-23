import type { CSSProperties } from "react";
import Link from "next/link";
import type { Coach } from "@/lib/cityCoaches";
import { Engine } from "./Engine";

export function StationBoard({ name, scripts, date, count }: {
  name: string;
  scripts?: { bengali: string; devanagari: string };
  date: string;
  count: number;
}) {
  return (
    <div className="station">
      <div className="station-board" style={{ "--letters": name.length } as CSSProperties}>
        {scripts && <p className="station-scripts">
          <span lang="bn">{scripts.bengali}</span><span lang="hi">{scripts.devanagari}</span>
        </p>}
        <h1 aria-label={`${name} today`}>
          <span className="station-name" aria-hidden="true">{[...name].map((letter, index) => <span key={index} style={{ "--i": index } as CSSProperties}>{letter}</span>)}</span>
          <span className="station-today" aria-hidden="true">today</span>
        </h1>
        <p className="station-foot"><span>{date}</span><Link href="/events">{count} {count === 1 ? "thing" : "things"} coming up</Link></p>
      </div>
    </div>
  );
}

/** The hill railway starts in Siliguri, so its train carries the main navigation. */
export function ToyTrain({ city, coaches }: { city: string; coaches: Coach[] }) {
  return (
    <div className="track">
      <nav className="container toy-train" aria-label={`Explore ${city}`}>
        {coaches.map((coach, index) => (
          <Link className="coach" key={coach.href} href={coach.href} style={{ "--i": coaches.length - index } as CSSProperties}>
            <span className="coach-windows" aria-hidden="true"><i /><i /><i /><i /><i /><i /></span>
            <strong>{coach.label}</strong>
            <span className="coach-count">{coach.count}</span>
          </Link>
        ))}
        <Engine />
      </nav>
    </div>
  );
}
