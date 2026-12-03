import { useMemo, useState } from "react";
import { ArrowLeft, Search, Store, MapPin, Phone, ExternalLink } from "lucide-react";
import { useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { getCategories, shops, buildMapsLink, type Shop } from "@/lib/shopsTemplesData";

export default function Shops() {
  const [, setLocation] = useLocation();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const categories = useMemo(() => getCategories(), []);

  const visibleShops = useMemo<Shop[]>(() => {
    const q = search.trim().toLowerCase();
    if (q) {
      return shops
        .filter((s) => s.name.toLowerCase().includes(q))
        .sort((a, b) => a.name.localeCompare(b.name))
        .slice(0, 200);
    }
    if (selectedCategory) {
      return shops
        .filter((s) => s.category === selectedCategory)
        .sort((a, b) => a.name.localeCompare(b.name));
    }
    return [];
  }, [search, selectedCategory]);

  const showingList = search.trim().length > 0 || selectedCategory;

  const handleBack = () => {
    if (search.trim()) {
      setSearch("");
      return;
    }
    if (selectedCategory) {
      setSelectedCategory(null);
      return;
    }
    setLocation("/shops-temples");
  };

  const openMap = (shop: Shop) => {
    const url = buildMapsLink({
      lat: shop.lat,
      lng: shop.lng,
      query: `${shop.name} ${shop.address}`,
    });
    window.open(url, "_blank");
  };

  return (
    <div className="min-h-screen bg-transparent flex flex-col">
      <header className="bg-white/10 backdrop-blur-md border-b border-white/20 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center gap-3">
          <button
            onClick={handleBack}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <h1 className="text-lg font-bold text-white drop-shadow-md">Shops</h1>
            <p className="text-xs text-gray-300 drop-shadow-sm">
              {search.trim()
                ? `Search results for "${search.trim()}"`
                : selectedCategory
                ? selectedCategory
                : "Browse by category or search"}
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search any shop by name..."
              className="pl-9 bg-white/10 border-white/20 text-white placeholder:text-gray-400 backdrop-blur-sm"
            />
          </div>

          {/* Category grid */}
          {!showingList && (
            <div>
              <h2 className="font-bold text-white drop-shadow-md text-2xl mb-6">
                Select a Category
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {categories.map((c) => (
                  <div
                    key={c.name}
                    onClick={() => setSelectedCategory(c.name)}
                    className="group relative p-[2px] rounded-[14px] cursor-pointer transition-all hover:scale-105"
                    style={{
                      background:
                        "radial-gradient(circle 80px at 80% -10%, rgba(255,255,255,0.1), rgba(24,27,27,0.3))",
                    }}
                  >
                    <div className="absolute top-0 right-0 w-[65%] h-[60%] rounded-[100px] shadow-[0_0_20px_rgba(255,255,255,0.2)] group-hover:shadow-[0_0_40px_rgba(255,255,255,0.3)] transition-all duration-300 ease-out -z-10" />
                    <div className="absolute bottom-0 left-0 w-[50px] h-[50%] rounded-[14px] transition-all duration-300 ease-out 
                      bg-[radial-gradient(circle_60px_at_0%_100%,_#3fff75,_#00ff8050,_transparent)] 
                      shadow-[-2px_9px_40px_#00ff2d40] 
                      group-hover:w-[80px] group-hover:shadow-[-4px_1px_45px_#00ff2d60]" />
                    <div className="relative px-5 py-4 group-hover:scale-105 rounded-[12px] text-white bg-[radial-gradient(circle_80px_at_80%_-50%,_rgba(119,119,119,0.2),_rgba(15,17,17,0.6))] z-10 transition-all duration-300 backdrop-blur-sm border border-white/10">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center border border-white/20">
                            <Store className="w-5 h-5 text-teal-300" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-white">{c.name}</h3>
                            <p className="text-xs text-gray-300">{c.count} shops</p>
                          </div>
                        </div>
                        <span className="text-teal-300 font-semibold">→</span>
                      </div>
                      <div className="absolute inset-0 rounded-[12px] bg-[radial-gradient(circle_60px_at_0%_100%,_#00e1ff1a,_#0000ff11,_transparent)] z-[-1]" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Shop list */}
          {showingList && (
            <div className="space-y-3">
              <h2 className="font-bold text-white drop-shadow-md text-xl">
                {visibleShops.length} {visibleShops.length === 1 ? "shop" : "shops"} found
              </h2>
              {visibleShops.length === 0 && (
                <p className="text-gray-300 text-sm">No shops match your search.</p>
              )}
              {visibleShops.map((shop) => (
                <div
                  key={shop.id}
                  onClick={() => openMap(shop)}
                  className="group relative p-[2px] rounded-[14px] cursor-pointer transition-all hover:scale-[1.02]"
                  style={{
                    background:
                      "radial-gradient(circle 80px at 80% -10%, rgba(255,255,255,0.1), rgba(24,27,27,0.3))",
                  }}
                >
                  <div className="absolute top-0 right-0 w-[55%] h-[55%] rounded-[100px] shadow-[0_0_15px_rgba(255,255,255,0.15)] group-hover:shadow-[0_0_30px_rgba(255,255,255,0.25)] transition-all duration-300 ease-out -z-10" />
                  <div className="relative px-5 py-4 rounded-[12px] text-white bg-[radial-gradient(circle_80px_at_80%_-50%,_rgba(119,119,119,0.2),_rgba(15,17,17,0.6))] z-10 backdrop-blur-sm border border-white/10">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-white truncate">{shop.name}</h3>
                        {shop.address && (
                          <p className="text-xs text-gray-300 mt-1 flex items-start gap-1">
                            <MapPin className="w-3 h-3 mt-0.5 flex-shrink-0" />
                            <span className="truncate">{shop.address}</span>
                          </p>
                        )}
                        {shop.phone && (
                          <p className="text-xs text-gray-300 mt-1 flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            {shop.phone}
                          </p>
                        )}
                        <p className="text-[10px] text-teal-300 mt-1 uppercase tracking-wide">
                          {shop.category}
                        </p>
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
          )}
        </div>
      </main>
    </div>
  );
}
