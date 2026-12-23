import { Heart } from "lucide-react";
import { SavedItems } from "@/components/personal/SavedItems";
import { PageHeader } from "@/components/layout/PageHeader";
export const metadata = { title: "Saved" };
export default function SavedPage() {
  return <><PageHeader title="Saved" icon={Heart}><p>Saved on this device, without an account.</p></PageHeader><SavedItems /></>;
}
