import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, MapPin, Copy, Share2, Search } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { searchBySAC } from "@/lib/houseData";

export default function SmartCodeSearch() {
  const [, setLocation] = useLocation();
  const [sacCode, setSacCode] = useState("");
  const [searchResult, setSearchResult] = useState<any>(null);
  const [searched, setSearched] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async () => {
    if (!sacCode.trim()) {
      toast.error("Please enter a Smart Code");
      return;
    }
    setIsSearching(true);
    try {
      const result = searchBySAC(sacCode);
      setSearchResult(result);
      setSearched(true);
      if (!result.found) toast.error(result.error || "House not found");
      else toast.success("House found!");
    } catch {
      toast.error("Error searching for house");
    } finally {
      setIsSearching(false);
    }
  };

  const handleCopySAC = () => {
    if (searchResult?.house?.smartCode) {
      navigator.clipboard.writeText(searchResult.house.smartCode);
      toast.success("Smart Code copied to clipboard!");
    }
  };

  const handleShareAddress = async () => {
    if (!searchResult?.house) return;
    const shareText = `I found a house at ${searchResult.house.smartCode} in Neyveli Township. Block ${searchResult.house.block}, ${searchResult.house.street}, Type ${searchResult.house.type}, Door ${searchResult.house.door}`;
    if (navigator.share) {
      try { await navigator.share({ title: "Neyveli House Location", text: shareText }); } catch {}
    } else {
      navigator.clipboard.writeText(shareText);
      toast.success("Address copied to clipboard!");
    }
  };

  const handleOpenMaps = () => {
    if (searchResult?.house) {
      window.open(`https://www.google.com/maps/dir/?api=1&destination=${searchResult.house.latitude},${searchResult.house.longitude}`, "_blank");
    }
  };

  // Glass card wrapper class
  const glassCard = "rounded-2xl border border-white/15 bg-white/5 backdrop-blur-xl shadow-[0_0_25px_rgba(20,184,166,0.15),0_0_50px_rgba(59,130,246,0.08)]";

  return (
    <div className="min-h-screen bg-transparent flex flex-col">
      {/* Header */}
      <header className="bg-white/5 backdrop-blur-md border-b border-white/10 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center gap-3">
          <button
            onClick={() => setLocation("/")}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-white/80" />
          </button>
          <div className="flex-1">
            <h1 className="text-lg font-bold text-white drop-shadow">Smart Code Search</h1>
            <p className="text-xs text-white/60">Enter a Smart Code to find a house</p>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-6">
        <div className="max-w-md mx-auto space-y-6">
          {/* Search Input */}
          <div className={`${glassCard} p-4`}>
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-white">Smart Code</label>
              <p className="text-xs text-white/60">
                Format: [Block][StreetNumber][HouseTypeNumber][HouseNumber]
                <br />
                Example: 1924513 (Block 19, Street 24, Type 5, Door 13)
              </p>
              <div className="flex gap-2">
                <Input
                  placeholder="e.g. 1924513"
                  value={sacCode}
                  onChange={(e) => setSacCode(e.target.value.toUpperCase())}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  className="flex-1 bg-white/10 border-white/20 text-white placeholder:text-white/40 focus-visible:ring-teal-400/50"
                />
                <Button
                  onClick={handleSearch}
                  disabled={isSearching}
                  className="bg-gradient-to-br from-teal-500 to-cyan-600 hover:from-teal-400 hover:to-cyan-500 text-white shadow-[0_0_15px_rgba(20,184,166,0.5)]"
                >
                  <Search className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Result */}
          {searched && searchResult && (
            <>
              {searchResult.found ? (
                <div className={`${glassCard} p-6 border-teal-400/30 shadow-[0_0_30px_rgba(20,184,166,0.3)]`}>
                  <div className="flex items-start gap-3 mb-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-[0_0_15px_rgba(20,184,166,0.5)]">
                      <MapPin className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white">House Found!</h3>
                      <p className="text-sm text-white/70">Your destination is ready</p>
                    </div>
                  </div>

                  <div className="space-y-3 bg-white/5 border border-white/10 rounded-lg p-4 backdrop-blur-sm">
                    <div>
                      <p className="text-xs text-white/50 uppercase font-semibold">Smart Code</p>
                      <div className="flex items-center gap-2 mt-1">
                        <p className="font-mono font-bold text-lg text-teal-300">{searchResult.house.smartCode}</p>
                        <button onClick={handleCopySAC} className="p-2 hover:bg-white/10 rounded transition-colors">
                          <Copy className="w-4 h-4 text-white/70" />
                        </button>
                      </div>
                    </div>

                    <div className="border-t border-white/10 pt-3">
                      <p className="text-xs text-white/50 uppercase font-semibold mb-2">Location Details</p>
                      <div className="space-y-1 text-sm text-white/85">
                        <p><span className="font-semibold text-white">Block:</span> {searchResult.house.block}</p>
                        <p><span className="font-semibold text-white">Street:</span> {searchResult.house.street}</p>
                        <p><span className="font-semibold text-white">Type:</span> {searchResult.house.type}</p>
                        <p><span className="font-semibold text-white">Door:</span> {searchResult.house.door}</p>
                        {searchResult.house.latitude != null && searchResult.house.longitude != null && (
                          <p><span className="font-semibold text-white">Coordinates:</span> {parseFloat(searchResult.house.latitude).toFixed(4)}, {parseFloat(searchResult.house.longitude).toFixed(4)}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className={`${glassCard} p-6 border-red-400/40 shadow-[0_0_25px_rgba(239,68,68,0.25)]`}>
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-red-500/80 rounded-lg flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white">House Not Found</h3>
                      <p className="text-sm text-white/70 mt-1">{searchResult.error}</p>
                    </div>
                  </div>
                </div>
              )}

              {searchResult.found && (
                <div className="space-y-2">
                  <Button
                    onClick={handleOpenMaps}
                    className="w-full bg-gradient-to-br from-teal-500 to-cyan-600 hover:from-teal-400 hover:to-cyan-500 text-white font-semibold py-3 shadow-[0_0_20px_rgba(20,184,166,0.5)]"
                  >
                    <MapPin className="w-4 h-4 mr-2" />
                    Open in Google Maps
                  </Button>
                  <Button
                    onClick={handleShareAddress}
                    variant="outline"
                    className="w-full bg-white/5 border-white/20 text-white hover:bg-white/10 hover:text-white backdrop-blur-md"
                  >
                    <Share2 className="w-4 h-4 mr-2" />
                    Share Address
                  </Button>
                </div>
              )}
            </>
          )}

          {/* Help Text */}
          <div className={`${glassCard} p-4 border-blue-400/30`}>
            <p className="text-sm text-white/85">
              <strong className="text-blue-300">💡 Tip:</strong> A Smart Code uniquely identifies every house in Neyveli. It concatenates Block, Street Number, House Type Number and House Number.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
