import { Landmark } from "lucide-react";
import LocationListPage from "@/components/LocationListPage";
import { atms } from "@/lib/shopsTemplesData";

export default function ATMs() {
  return <LocationListPage title="ATMs & Banks" backTo="/shops-temples" items={atms}
    itemLabelSingular="ATM" itemLabelPlural="ATMs"
    itemIcon={<Landmark className="w-5 h-5 text-teal-300" />} />;
}
