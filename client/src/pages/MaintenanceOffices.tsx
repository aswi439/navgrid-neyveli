import { ArrowLeft, Zap, Heart, Home } from "lucide-react";
import { useLocation } from "wouter";

const officeTypes = [
  {
    id: "CAMPS OFFICE",
    title: "CAMPS Office",
    description: "Civil & maintenance services by block",
    icon: <Home className="w-6 h-6 text-teal-400" />,
    path: "/admin-offices/maintenance/camps",
  },
  {
    id: "FUSE OFF CALL",
    title: "Fuse Off Call",
    description: "Electrical fuse office for your block",
    icon: <Zap className="w-6 h-6 text-teal-400" />,
    path: "/admin-offices/maintenance/fuse",
  },
  {
    id: "HEALTH OFFICE",
    title: "Health Office",
    description: "Health & medical services by block",
    icon: <Heart className="w-6 h-6 text-teal-400" />,
    path: "/admin-offices/maintenance/health",
  },
  {
    id: "ROADS OFFICE",
    title: "Roads Office",
    description: "Roads & infrastructure office for your block",
    icon: (
      <svg className="w-6 h-6 text-teal-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
        <path d="M3 17l3-10h12l3 10" />
        <path d="M12 7v10M8 17l1-4M16 17l-1-4" />
      </svg>
    ),
    path: "/admin-offices/maintenance/roads",
  },
];

export default function MaintenanceOffices() {
  const [, setLocation] = useLocation();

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
            <h1 className="text-lg font-bold text-white drop-shadow-md">Maintenance Offices</h1>
            <p className="text-xs text-gray-300 drop-shadow-sm">Select office type</p>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
          {officeTypes.map((o) => (
            <div
              key={o.id}
              onClick={() => setLocation(o.path)}
              className="group relative p-[2px] rounded-[16px] cursor-pointer transition-all duration-300 hover:scale-105"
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
              <div className="relative px-6 py-8 group-hover:scale-105 rounded-[14px] text-white bg-[radial-gradient(circle_80px_at_80%_-50%,_rgba(119,119,119,0.2),_rgba(15,17,17,0.6))] z-10 transition-all duration-300 backdrop-blur-sm border border-white/10">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center flex-shrink-0 backdrop-blur-sm border border-white/20">
                    {o.icon}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-white mb-1 text-lg">{o.title}</h3>
                    <p className="text-sm text-gray-200">{o.description}</p>
                  </div>
                </div>
                <div className="absolute inset-0 rounded-[14px] bg-[radial-gradient(circle_60px_at_0%_100%,_#00e1ff1a,_#0000ff11,_transparent)] z-[-1]" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
