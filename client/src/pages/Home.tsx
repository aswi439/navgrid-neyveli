import { MapPin, Store, Building2, Navigation, Search } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { UpperHUDLeft, UpperHUDRight } from "@/components/UpperHUD";

interface FeatureOption {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  status: "active" | "coming";
  onClick: () => void;
}

export default function Home() {
  const [, setLocation] = useLocation();

  const handleLocateHouses = () => setLocation("/locator");
  const handleSmartCodeSearch = () => setLocation("/sac-search");
  const handleLocateMyself = () => setLocation("/locate-myself");
  const handleComingSoon = () => {
    toast.info("Coming soon! This feature is under development.");
  };

  const features: FeatureOption[] = [
    {
      id: "locate-houses",
      title: "Locate Houses",
      description: "Find any house in Neyveli by block, street, and door number",
      icon: <MapPin className="w-6 h-6 text-teal-400" />,
      status: "active",
      onClick: handleLocateHouses,
    },
    {
      id: "smart-code",
      title: "Smart Code Search",
      description: "Find a house by entering its Smart Code",
      icon: <Search className="w-6 h-6 text-teal-400" />,
      status: "active",
      onClick: handleSmartCodeSearch,
    },
    {
      id: "shops",
      title: "Public Amenities",
      description: "Shops, schools, worship, parks, transport, ATMs and fuel",
      icon: <Store className="w-6 h-6 text-teal-400" />,
      status: "active",
      onClick: () => setLocation("/shops-temples"),
    },
    {
      id: "locate-myself",
      title: "Locate Myself",
      description: "Find your current location and nearest house",
      icon: <Navigation className="w-6 h-6 text-teal-400" />,
      status: "active",
      onClick: handleLocateMyself,
    },
    {
      id: "admin",
      title: "Admin Offices & Community Halls",
      description: "Administrative offices, community halls and services",
      icon: <Building2 className="w-6 h-6 text-teal-400" />,
      status: "active",
      onClick: () => setLocation("/admin-offices"),
    },
  ];

  return (
    <div className="min-h-screen bg-transparent flex flex-col justify-between">
      {/* Upper HUD flanking the central 3D robot */}
      <header className="w-full px-4 sm:px-8 lg:px-12 pt-6 lg:pt-8 pointer-events-none z-10">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(280px,32%)_minmax(0,1fr)] gap-8 items-start">
          <div className="pointer-events-auto">
            <UpperHUDLeft />
          </div>
          {/* Middle column: Keeps center open for interactive 3D robot */}
          <div className="hidden lg:block min-h-[140px]" />
          <div className="pointer-events-auto">
            <UpperHUDRight />
          </div>
        </div>
      </header>

      <main className="w-full px-4 sm:px-8 lg:px-12 pb-10 lg:pb-16 pt-2 -translate-y-4 lg:-translate-y-7 pointer-events-none z-10 transition-transform duration-300">
        {/* Top row: two cards on the sides, robot visible in the gap */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(280px,32%)_minmax(0,1fr)] gap-6 items-stretch mb-5">
          <div className="pointer-events-auto lg:pl-4 h-full">
            <FeatureCard feature={features[0]} />
          </div>
          <div className="hidden lg:block" />
          <div className="pointer-events-auto lg:pr-4 h-full">
            <FeatureCard feature={features[1]} />
          </div>
        </div>

        {/* Bottom row: three cards across */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch pointer-events-auto">
          <FeatureCard feature={features[2]} />
          <FeatureCard feature={features[3]} />
          <FeatureCard feature={features[4]} />
        </div>
      </main>
    </div>
  );
}

function FeatureCard({ feature }: { feature: FeatureOption }) {
  const disabled = feature.status === "coming";
  return (
    <div
      onClick={disabled ? undefined : feature.onClick}
      className={`group relative h-full p-[2px] rounded-[16px] transition-all duration-300 ${
        disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer hover:scale-105"
      }`}
      style={{
        background:
          "radial-gradient(circle 80px at 80% -10%, rgba(255,255,255,0.1), rgba(24,27,27,0.3))",
      }}
    >
      <div className="absolute top-0 right-0 w-[65%] h-[60%] rounded-[120px] shadow-[0_0_20px_rgba(255,255,255,0.2)] group-hover:shadow-[0_0_40px_rgba(255,255,255,0.3)] transition-all duration-300 ease-out -z-10" />
      <div
        className="absolute bottom-0 left-0 w-[50px] h-[50%] rounded-[17px] transition-all duration-300 ease-out
          bg-[radial-gradient(circle_60px_at_0%_100%,_#3fff75,_#00ff8050,_transparent)]
          shadow-[-2px_9px_40px_#00ff2d40]
          group-hover:w-[90px] group-hover:shadow-[-4px_1px_45px_#00ff2d60]"
      />
      <div className="relative h-full flex flex-col justify-between px-6 py-5 rounded-[14px] text-white bg-[radial-gradient(circle_80px_at_80%_-50%,_rgba(119,119,119,0.2),_rgba(15,17,17,0.6))] z-10 transition-all duration-300 backdrop-blur-sm border border-white/10">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center flex-shrink-0 backdrop-blur-sm border border-white/20">
            {feature.icon}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-outfit font-bold tracking-tight text-white mb-1 text-lg leading-tight">{feature.title}</h3>
            <p className="font-jakarta text-sm text-slate-200/90 leading-snug">{feature.description}</p>
          </div>
        </div>
        <div className="pl-16 pt-3">
          <span
            className={`inline-block px-2.5 py-1 text-[11px] font-space font-semibold tracking-wide rounded-full ${
              feature.status === "active"
                ? "bg-green-500/20 text-green-300 border border-green-400/40"
                : "bg-yellow-500/20 text-yellow-300 border border-yellow-400/40"
            }`}
          >
            {feature.status === "active" ? "● Active" : "● Coming Soon"}
          </span>
        </div>
        <div className="absolute inset-0 rounded-[14px] bg-[radial-gradient(circle_60px_at_0%_100%,_#00e1ff1a,_#0000ff11,_transparent)] z-[-1]" />
      </div>
    </div>
  );
}
