"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Plus, Sun, Ticket, Utensils } from "lucide-react";

const items = [
  { label: "Today", href: "/", icon: Sun },
  { label: "Events", href: "/events", icon: Ticket },
  { label: "Add", href: "/tell-us", icon: Plus },
  { label: "Places", href: "/explore", icon: Utensils },
  { label: "Saved", href: "/saved", icon: Heart },
];

export function BottomBar() {
  const pathname = usePathname();
  return (
    <nav className="bottom-bar" aria-label="Quick navigation">
      {items.map(({ label, href, icon: Icon }) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href) || (href === "/explore" && pathname.startsWith("/places"));
        return <Link key={href} href={href} aria-current={active ? "page" : undefined}><Icon size={21} aria-hidden="true" /><span>{label}</span></Link>;
      })}
    </nav>
  );
}
