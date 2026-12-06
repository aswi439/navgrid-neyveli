import { ArrowLeft, Building2, MapPin, ExternalLink } from "lucide-react";
import { useLocation } from "wouter";
import adminData from "@/data/administrative_offices.json";

interface AdminOffice {
  officeName: string;
  category: string;
  latitude: number;
  longitude: number;
}

interface Props {
  category?: string;
}

export default function AdministrativeOffices({ category }: Props) {
  const [, setLocation] = useLocation();
  const cat = category ? decodeURIComponent(category) : "Administrative";

  const offices = (adminData as AdminOffice[]).filter(
    (o) => o.officeName.trim() !== "" && o.category === cat,
  );

  const openMap = (office: AdminOffice) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${office.latitude},${office.longitude}`;
    window.open(url, "_blank");
  };

  return (
    <div className="min-h-screen bg-transparent flex flex-col">
      <header className="bg-white/10 backdrop-blur-md border-b border-white/20 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center gap-3">
          <button
            onClick={() => setLocation("/admin-offices")}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <h1 className="text-lg font-bold text-white drop-shadow-md">{cat} Offices</h1>
            <p className="text-xs text-gray-300 drop-shadow-sm">
              {offices.length} location{offices.length === 1 ? "" : "s"} listed
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-3">
          {offices.length === 0 && (
            <p className="text-center text-gray-300">No offices listed in this category.</p>
          )}
          {offices.map((office, idx) => (
            <button
              type="button"
              key={idx}
              onClick={() => openMap(office)}
              className="w-full text-left rounded-xl border border-white/12 bg-zinc-950/80 px-5 py-4 text-white transition-all duration-150 cursor-pointer hover:border-teal-400/50 hover:bg-zinc-900/90 hover:shadow-[0_4px_18px_rgba(20,184,166,0.16)]"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center border border-white/15 flex-shrink-0">
                    <Building2 className="w-5 h-5 text-teal-300" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-white">{office.officeName}</h3>
                    <p className="text-xs text-gray-300 mt-1 flex items-center gap-1">
                      <MapPin className="w-3 h-3 flex-shrink-0" />
                      <span>
                        {office.latitude.toFixed(6)}, {office.longitude.toFixed(6)}
                      </span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-teal-300 text-sm font-semibold flex-shrink-0">
                  Map
                  <ExternalLink className="w-4 h-4" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </main>
    </div>
  );
}
