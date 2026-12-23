import Link from "next/link";
import { Menu, X } from "lucide-react";
import { mainLinks } from "@/config/categories";
import { Dropdown } from "../ui/Dropdown";

const links = [
  ...mainLinks,
  { label: "Search", href: "/search" },
  { label: "My Townza", href: "/my-townza" },
  { label: "Sign in", href: "/login" },
];

export function MobileMenu() {
  return <Dropdown className="mobile-menu" label="Menu" summary={<>
    <Menu className="menu-open-icon" size={20} aria-hidden="true" /><X className="menu-close-icon" size={20} aria-hidden="true" />
  </>}>
    <nav aria-label="Menu">{links.map(({ label, href }) => <Link key={href} href={href}>{label}</Link>)}</nav>
  </Dropdown>;
}
