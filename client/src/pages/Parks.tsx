import { Trees } from "lucide-react";
import LocationListPage from "@/components/LocationListPage";
import { parks } from "@/lib/shopsTemplesData";

export default function Parks() {
  return <LocationListPage title="Parks & Gardens" backTo="/shops-temples" items={parks}
    itemLabelSingular="park" itemLabelPlural="parks"
    itemIcon={<Trees className="w-5 h-5 text-teal-300" />} />;
}
