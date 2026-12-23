"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { mainLinks } from "@/config/categories";

export function NavLinks() {
  const pathname = usePathname();
  return <nav className="desktop-nav" aria-label="Primary navigation">
    {mainLinks.map(({ label, href }) => (
      <Link key={href} href={href} aria-current={(href === "/" ? pathname === "/" : pathname.startsWith(href)) ? "page" : undefined}>{label}</Link>
    ))}
  </nav>;
}
