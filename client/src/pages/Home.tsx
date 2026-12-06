import { MapPin, Store, Building2, Navigation, Search } from "lucide-react";
import { useLocation } from "wouter";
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

  const features: FeatureOption[] = [
    {
      id: "locate-houses",
      title: "Locate Houses",
      description: "Find any house in Neyveli by block, street, and door number",
      icon: <MapPin className="w-6 h-6 text-teal-400" />,
      status: "active",
      onClick: () => setLocation("/locator"),
    },
    {
      id: "smart-code",
      title: "Smart Code Search",
      description: "Find any house instantly using its Smart Address Code",
      icon: <Search className="w-6 h-6 text-teal-400" />,
      status: "active",
      onClick: () => setLocation("/sac-search"),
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
      description: "Find your current GPS location and nearest quarters",
      icon: <Navigation className="w-6 h-6 text-teal-400" />,
      status: "active",
      onClick: () => setLocation("/locate-myself"),
    },
    {
      id: "admin",
      title: "Admin Offices & Halls",
      description: "Administrative offices, maintenance, and community halls",
      icon: <Building2 className="w-6 h-6 text-teal-400" />,
      status: "active",
      onClick: () => setLocation("/admin-offices"),
    },
  ];

  return (
    <div className="min-h-screen bg-transparent flex flex-col justify-between">
      {/* Upper HUD flanking the central 3D robot */}
      <header className="w-full px-4 sm:px-8 lg:px-12 pt-5 lg:pt-7 pointer-events-none z-10">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(260px,30%)_minmax(0,1fr)] gap-6 lg:gap-8 items-start">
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

      <main className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pb-20 sm:pb-12 lg:pb-14 pt-2 lg:-translate-y-4 pointer-events-none z-10">
        {/* Top row: two equal-height cards flanking the central robot */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(260px,30%)_minmax(0,1fr)] gap-4 sm:gap-6 items-stretch mb-4 sm:mb-6">
          <div className="pointer-events-auto h-full">
            <FeatureCard feature={features[0]} />
          </div>
          <div className="hidden lg:block" />
          <div className="pointer-events-auto h-full">
            <FeatureCard feature={features[1]} />
          </div>
        </div>

        {/* Bottom row: three equal-height cards evenly aligned */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 items-stretch pointer-events-auto">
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
    <button
      type="button"
      disabled={disabled}
      onClick={disabled ? undefined : feature.onClick}
      className={`group relative w-full h-full text-left overflow-hidden rounded-2xl border border-white/12 bg-zinc-950/75 p-5 sm:p-6 transition-all duration-200 flex flex-col justify-between ${
        disabled
          ? "opacity-60 cursor-not-allowed"
          : "cursor-pointer hover:-translate-y-0.5 hover:border-teal-400/50 hover:bg-zinc-900/85 hover:shadow-[0_8px_28px_rgba(20,184,166,0.2)] active:scale-[0.99]"
      } shadow-[0_6px_24px_rgba(0,0,0,0.45)] focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400`}
    >
      {/* Clean contained corner glow (GPU gradient without heavy blur filters) */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-75 group-hover:opacity-100 transition-opacity duration-200"
        style={{
          background:
            "radial-gradient(140px circle at 0% 100%, rgba(16,185,129,0.22), transparent 70%), radial-gradient(160px circle at 95% 0%, rgba(56,189,248,0.08), transparent 70%)",
        }}
      />

      <div className="relative z-10 flex items-start gap-4 flex-1">
        <div className="w-11 h-11 sm:w-12 sm:h-12 bg-white/8 rounded-xl flex items-center justify-center flex-shrink-0 border border-white/15 group-hover:border-teal-400/40 transition-colors">
          {feature.icon}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-outfit font-bold tracking-tight text-white mb-1 text-base sm:text-lg leading-snug">
            {feature.title}
          </h3>
          <p className="font-jakarta text-xs sm:text-sm text-slate-300/90 leading-relaxed">
            {feature.description}
          </p>
        </div>
      </div>

      <div className="relative z-10 mt-4 pt-1 flex items-center justify-between">
        <span
          className={`inline-block px-2.5 py-0.5 text-[11px] font-space font-semibold tracking-wide rounded-full ${
            feature.status === "active"
              ? "bg-emerald-500/15 text-emerald-300 border border-emerald-400/35"
              : "bg-yellow-500/15 text-yellow-300 border border-yellow-400/35"
          }`}
        >
          {feature.status === "active" ? "● Active" : "● Coming Soon"}
        </span>
        <span className="text-xs font-space text-teal-400/80 opacity-0 group-hover:opacity-100 transition-opacity">
          Open →
        </span>
      </div>
    </button>
  );
}
