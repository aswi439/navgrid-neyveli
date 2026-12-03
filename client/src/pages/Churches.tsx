import { Church } from "lucide-react";
import LocationListPage from "@/components/LocationListPage";
import { churches } from "@/lib/shopsTemplesData";

export default function Churches() {
  const items = churches.map((c) => ({ id: c.id, name: c.name, lat: c.lat, lng: c.lng, subtitle: c.block }));
  return <LocationListPage title="Churches" backTo="/places-of-worship" items={items}
    itemLabelSingular="church" itemLabelPlural="churches"
    itemIcon={<Church className="w-5 h-5 text-teal-300" />} />;
}
