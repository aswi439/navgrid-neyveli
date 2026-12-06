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

          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2.5 sm:gap-3">
            {allBlocks.map((block) => (
              <button
                type="button"
                key={block.blockNumber}
                disabled={!block.hasData}
                onClick={() => handleBlockClick(block)}
                className={`rounded-xl border p-3 sm:py-4 text-center transition-all duration-150 ${
                  block.hasData
                    ? "cursor-pointer border-white/15 bg-zinc-950/80 hover:-translate-y-0.5 hover:border-teal-400/55 hover:bg-zinc-900/90 hover:shadow-[0_6px_20px_rgba(20,184,166,0.2)] active:scale-95"
                    : "opacity-40 cursor-not-allowed border-white/10 bg-zinc-950/50"
                }`}
              >
                <h3 className="font-bold text-base sm:text-lg text-white">{block.blockNumber}</h3>
                <p className="text-xs text-gray-300 mt-1">
                  {block.hasData ? (
                    <ExternalLink className="w-3 h-3 mx-auto text-teal-300" />
                  ) : (
                    "•"
                  )}
                </p>
              </button>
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
