import { ArrowLeft, MapPin, ExternalLink } from "lucide-react";
import { useLocation } from "wouter";
import maintenanceData from "@/data/maintenance_offices.json";

interface MaintenanceEntry {
  office: string;
  block: number;
  latitude: number;
  longitude: number;
  details: string;
}

const allEntries = maintenanceData as MaintenanceEntry[];

// Map slug → office key in JSON
const officeSlugMap: Record<string, string> = {
  camps: "CAMPS OFFICE",
  fuse: "FUSE OFF CALL",
  health: "HEALTH OFFICE",
  roads: "ROADS OFFICE",
};

const officeTitleMap: Record<string, string> = {
  camps: "CAMPS Office",
  fuse: "Fuse Off Call",
  health: "Health Office",
  roads: "Roads Office",
};

interface Props {
  slug: string;
}

export default function MaintenanceBlockSelector({ slug }: Props) {
  const [, setLocation] = useLocation();
  const officeKey = officeSlugMap[slug] ?? "";
  const officeTitle = officeTitleMap[slug] ?? slug;

  // Get all blocks for this office type
  const entries = allEntries.filter((e) => e.office === officeKey);
  const blocks = Array.from(new Set(entries.map((e) => e.block))).sort((a, b) => a - b);

  // Build full block grid 1–32 (same pattern as HouseLocator)
  const allBlocks = Array.from({ length: 32 }, (_, i) => {
    const num = i + 1;
    const entry = entries.find((e) => e.block === num);
    return { blockNumber: num, hasData: !!entry, entry: entry ?? null };
  });

  const openMap = (entry: MaintenanceEntry) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${entry.latitude},${entry.longitude}`;
    window.open(url, "_blank");
  };

  const handleBlockClick = (block: { blockNumber: number; hasData: boolean; entry: MaintenanceEntry | null }) => {
    if (!block.hasData || !block.entry) return;
    openMap(block.entry);
  };

  return (
    <div className="min-h-screen bg-transparent flex flex-col">
      <header className="bg-white/10 backdrop-blur-md border-b border-white/20 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center gap-3">
          <button
            onClick={() => setLocation("/admin-offices/maintenance")}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <h1 className="text-lg font-bold text-white drop-shadow-md">{officeTitle}</h1>
            <p className="text-xs text-gray-300 drop-shadow-sm">Select your block to get directions</p>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <h2 className="font-bold text-white drop-shadow-md text-2xl mb-6">Select a Block (1–32)</h2>

          <div className="grid grid-cols-8 gap-3">
            {allBlocks.map((block) => (
              <div
                key={block.blockNumber}
                onClick={() => handleBlockClick(block)}
                className={`group relative p-[2px] rounded-[12px] transition-all ${
                  block.hasData
                    ? "cursor-pointer hover:scale-110"
                    : "opacity-40 cursor-not-allowed"
                }`}
                style={{
                  background: block.hasData
                    ? "radial-gradient(circle 60px at 80% -10%, rgba(255,255,255,0.1), rgba(24,27,27,0.3))"
                    : "radial-gradient(circle 60px at 80% -10%, rgba(100,100,100,0.05), rgba(24,27,27,0.2))",
                }}
              >
                {block.hasData && (
                  <div className="absolute top-0 right-0 w-[50%] h-[50%] rounded-[80px] shadow-[0_0_15px_rgba(255,255,255,0.2)] group-hover:shadow-[0_0_30px_rgba(255,255,255,0.3)] transition-all duration-300 ease-out -z-10" />
                )}
                {block.hasData && (
                  <div
                    className="absolute bottom-0 left-0 w-[30px] h-[40%] rounded-[12px] transition-all duration-300 ease-out 
                    bg-[radial-gradient(circle_40px_at_0%_100%,_#3fff75,_#00ff8050,_transparent)] 
                    shadow-[-2px_9px_30px_#00ff2d40] 
                    group-hover:w-[50px] group-hover:shadow-[-4px_1px_35px_#00ff2d60]"
                  />
                )}
                <div className="relative px-3 py-4 group-hover:scale-105 rounded-[10px] text-white bg-[radial-gradient(circle_60px_at_80%_-50%,_rgba(119,119,119,0.2),_rgba(15,17,17,0.6))] z-10 transition-all duration-300 backdrop-blur-sm border border-white/10 text-center">
                  <h3 className="font-bold text-lg">{block.blockNumber}</h3>
                  <p className="text-xs text-gray-300">
                    {block.hasData ? (
                      <ExternalLink className="w-3 h-3 mx-auto text-teal-300" />
                    ) : (
                      "•"
                    )}
                  </p>
                  <div className="absolute inset-0 rounded-[10px] bg-[radial-gradient(circle_40px_at_0%_100%,_#00e1ff1a,_#0000ff11,_transparent)] z-[-1]" />
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs text-gray-300 text-center mt-4 flex items-center justify-center gap-1">
            <ExternalLink className="w-3 h-3 text-teal-300" />
            <span>= Tap to open in Google Maps</span>
            <span className="ml-3">• = Not covered</span>
          </p>

          {/* Info note: multiple blocks can share an office */}
          <div className="mt-4 p-4 bg-white/5 backdrop-blur-md border border-white/10 rounded-lg">
            <p className="text-xs text-gray-300">
              <MapPin className="w-3 h-3 inline mr-1 text-teal-300" />
              Some blocks share the same office location. Tapping any block will open Google Maps directions to the responsible office.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
