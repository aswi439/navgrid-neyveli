import { Fuel as FuelIcon } from "lucide-react";
import LocationListPage from "@/components/LocationListPage";
import { fuel } from "@/lib/shopsTemplesData";

export default function Fuel() {
  return <LocationListPage title="Petrol Bunks & EV Charging" backTo="/shops-temples" items={fuel}
    itemLabelSingular="station" itemLabelPlural="stations"
    itemIcon={<FuelIcon className="w-5 h-5 text-teal-300" />} />;
}
