"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { usePersonalisation } from "@/lib/personalisation";
export function HeaderPersonal() {
  const data = usePersonalisation();
  return <>
    <Link className="icon-button saved-link" href="/saved" aria-label={`Saved items, ${data.saved.length}`}><Heart size={18} />{data.saved.length > 0 && <span>{data.saved.length}</span>}</Link>
  </>;
}
