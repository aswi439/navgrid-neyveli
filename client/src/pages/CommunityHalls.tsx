import { Building } from "lucide-react";
import LocationListPage from "@/components/LocationListPage";
import { communityHalls } from "@/lib/shopsTemplesData";

export default function CommunityHalls() {
  return <LocationListPage title="Community Halls" backTo="/admin-offices" items={communityHalls}
    itemLabelSingular="community hall" itemLabelPlural="community halls"
    itemIcon={<Building className="w-5 h-5 text-teal-300" />} />;
}
