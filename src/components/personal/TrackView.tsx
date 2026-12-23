"use client";

import { useEffect } from "react";
import { addRecentlyViewed, type ItemType } from "@/lib/personalisation";

export function TrackView({ type, id, slug }: { type: ItemType; id: string; slug: string }) {
  useEffect(() => { addRecentlyViewed({ type, id, slug }); }, [type, id, slug]);
  return null;
}
