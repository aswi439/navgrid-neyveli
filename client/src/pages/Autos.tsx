import { Car } from "lucide-react";
import LocationListPage from "@/components/LocationListPage";
import { autos } from "@/lib/shopsTemplesData";

export default function Autos() {
  return <LocationListPage title="Auto Stands" backTo="/public-amenities/transport" items={autos}
    itemLabelSingular="auto stand" itemLabelPlural="auto stands"
    itemIcon={<Car className="w-5 h-5 text-teal-300" />} />;
}
