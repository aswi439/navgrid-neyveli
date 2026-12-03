import { Car } from "lucide-react";
import LocationListPage from "@/components/LocationListPage";
import { cabs } from "@/lib/shopsTemplesData";

export default function CabsTravels() {
  return <LocationListPage title="Cabs & Travels" backTo="/public-amenities/transport" items={cabs}
    itemLabelSingular="cab service" itemLabelPlural="cab services"
    itemIcon={<Car className="w-5 h-5 text-teal-300" />} />;
}
