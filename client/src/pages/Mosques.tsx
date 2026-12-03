import { MoonStar } from "lucide-react";
import LocationListPage from "@/components/LocationListPage";
import { mosques } from "@/lib/shopsTemplesData";

export default function Mosques() {
  const items = mosques.map((m) => ({ id: m.id, name: m.name, lat: m.lat, lng: m.lng, subtitle: m.block }));
  return <LocationListPage title="Mosques" backTo="/places-of-worship" items={items}
    itemLabelSingular="mosque" itemLabelPlural="mosques"
    itemIcon={<MoonStar className="w-5 h-5 text-teal-300" />} />;
}
