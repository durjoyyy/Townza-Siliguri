import Link from "next/link";
import { siteConfig } from "@/config/site";

export function Footer() {
  return (
    <footer className="footer">
      <svg className="hills" viewBox="0 0 1440 220" preserveAspectRatio="none" aria-hidden="true">
        <path className="hill-far" d="M0 220V128l150-62 92 40L420 18l128 92 96-34 190 78 158-110 120 74 108-40 220 92v22z" />
        <path className="hill-mid" d="M0 220v-62c160-60 300-54 470 0s300 40 460-8 340-44 510 14v56z" />
        <path className="hill-near" d="M0 260v-66c220-44 420-34 660-2s500 14 780-20v88z" />
      </svg>
      <div className="container footer-inner">
        <div>
          <Link href="/" className="brand footer-brand"><span className="brand-mark">T</span><span>TOWNZA</span></Link>
          <p>Good to know. Better to go.</p>
        </div>
        <nav aria-label="Footer navigation">
          {siteConfig.navigation.map((item) => (
            <Link key={item.href} href={item.href}>{item.label}</Link>
          ))}
        </nav>
        <p className="copyright">© {new Date().getFullYear()} Townza</p>
      </div>
    </footer>
  );
}
