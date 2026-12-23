import Link from "next/link";
import { ChevronDown, MapPin, Plus, Search } from "lucide-react";
import { liveCities, type CurationCity } from "@/config/curationCities";
import { CityPicker } from "../CityPicker";
import { Dropdown } from "../ui/Dropdown";
import { MobileMenu } from "./MobileMenu";
import { NavLinks } from "./NavLinks";
import { HeaderPersonal } from "../personal/HeaderPersonal";
import { HeaderAuth } from "../auth/HeaderAuth";

export function Header({ city }: { city: CurationCity }) {
  return (
    <header className="header">
      <div className="container header-inner">
        <Link className="brand" href="/" aria-label="Townza home">
          <span className="brand-mark">T</span><span>TOWNZA</span>
        </Link>
        <NavLinks />
        <div className="header-actions">
          <Dropdown className="header-city" label={`Current city: ${city.name}. City options`} summary={<>
            <MapPin size={16} aria-hidden="true" /><span>{city.name}</span><ChevronDown className="dropdown-arrow" size={15} aria-hidden="true" />
          </>}>
            {liveCities.length > 1 ? <><p>Choose your city</p><CityPicker city={city} /></> : <p>We&apos;re starting with {city.name} and doing it properly.</p>}
            <Link href="/tell-us?type=city">Request your city</Link>
          </Dropdown>
          <Link className="icon-button header-search" href="/search" aria-label={`Search ${city.name}`}><Search size={18} /></Link>
          <HeaderPersonal />
          <HeaderAuth />
          <Link className="header-tip" href="/tell-us"><Plus size={18} aria-hidden="true" /> Tell us</Link>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
