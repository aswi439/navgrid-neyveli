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
            <div
              key={idx}
              onClick={() => openMap(office)}
              className="group relative p-[2px] rounded-[14px] cursor-pointer transition-all hover:scale-[1.02]"
              style={{
                background:
                  "radial-gradient(circle 80px at 80% -10%, rgba(255,255,255,0.1), rgba(24,27,27,0.3))",
              }}
            >
              <div className="absolute top-0 right-0 w-[55%] h-[55%] rounded-[100px] shadow-[0_0_15px_rgba(255,255,255,0.15)] group-hover:shadow-[0_0_30px_rgba(255,255,255,0.25)] transition-all duration-300 ease-out -z-10" />
              <div
                className="absolute bottom-0 left-0 w-[40px] h-[45%] rounded-[14px] transition-all duration-300 ease-out 
                bg-[radial-gradient(circle_50px_at_0%_100%,_#3fff75,_#00ff8050,_transparent)] 
                shadow-[-2px_9px_30px_#00ff2d40] 
                group-hover:w-[70px]"
              />
              <div className="relative px-5 py-4 rounded-[12px] text-white bg-[radial-gradient(circle_80px_at_80%_-50%,_rgba(119,119,119,0.2),_rgba(15,17,17,0.6))] z-10 backdrop-blur-sm border border-white/10">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center border border-white/20 flex-shrink-0">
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
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
