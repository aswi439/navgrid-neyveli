import { useMemo, useState } from "react";
import { ArrowLeft, Search, Landmark, MapPin, ExternalLink } from "lucide-react";
import { useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { temples, buildMapsLink, type Temple } from "@/lib/shopsTemplesData";

export default function Temples() {
  const [, setLocation] = useLocation();
  const [search, setSearch] = useState("");

  const visible = useMemo<Temple[]>(() => {
    const q = search.trim().toLowerCase();
    const list = q
      ? temples.filter(
          (t) => t.name.toLowerCase().includes(q) || t.address.toLowerCase().includes(q)
        )
      : temples;
    return [...list].sort((a, b) => a.name.localeCompare(b.name));
  }, [search]);

  const openMap = (t: Temple) => {
    const url = buildMapsLink({ lat: t.lat, lng: t.lng, query: `${t.name} ${t.address}` });
    window.open(url, "_blank");
  };

  return (
    <div className="min-h-screen bg-transparent flex flex-col">
      <header className="bg-white/10 backdrop-blur-md border-b border-white/20 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center gap-3">
          <button
            onClick={() => setLocation("/places-of-worship")}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <h1 className="text-lg font-bold text-white drop-shadow-md">Temples</h1>
            <p className="text-xs text-gray-300 drop-shadow-sm">
              {visible.length} temples around Neyveli
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search temple by name..."
              className="pl-9 bg-white/10 border-white/20 text-white placeholder:text-gray-400 backdrop-blur-sm"
            />
          </div>

          <div className="space-y-3">
            {visible.length === 0 && (
              <p className="text-gray-300 text-sm">No temples match your search.</p>
            )}
            {visible.map((t) => (
              <button
                type="button"
                key={t.id}
                onClick={() => openMap(t)}
                className="w-full text-left rounded-xl border border-white/12 bg-zinc-950/80 px-5 py-4 text-white transition-all duration-150 cursor-pointer hover:border-teal-400/50 hover:bg-zinc-900/90 hover:shadow-[0_4px_18px_rgba(20,184,166,0.16)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center border border-white/15 flex-shrink-0">
                      <Landmark className="w-5 h-5 text-teal-300" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-white">{t.name}</h3>
                      {t.address && (
                        <p className="text-xs text-gray-300 mt-1 flex items-start gap-1">
                          <MapPin className="w-3 h-3 mt-0.5 flex-shrink-0" />
                          <span className="truncate">{t.address}</span>
                        </p>
                      )}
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
        </div>
      </main>
    </div>
  );
}
