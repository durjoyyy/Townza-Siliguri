import { UserRound } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { PersonalDashboard } from "@/components/personal/Personalisation";
export const metadata = { title: "My Townza" };
export default function MyTownzaPage() {
  return <><PageHeader title="My Townza" icon={UserRound}><p>Your choices are stored on this device.</p></PageHeader><PersonalDashboard /></>;
}
