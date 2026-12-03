import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft, MapPin, Navigation, Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { getNearestHouse } from "@/lib/houseData";

export default function LocateMyself() {
  const [, setLocation] = useLocation();
  const [coords, setCoords] = useState<{ lat: number; lng: number; accuracy: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const nearestHouseResult = useMemo(
    () => (coords ? getNearestHouse(coords.lat, coords.lng, 0.5) : { found: false, house: null }),
    [coords]
  );
  const nearestHouseQuery = { data: nearestHouseResult, isLoading: false };

  useEffect(() => { requestLocation(); }, []);

  const requestLocation = () => {
    setLoading(true);
    setError(null);
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser");
      setLoading(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        setCoords({ lat: latitude, lng: longitude, accuracy });
        setLoading(false);
        toast.success("Location found!");
      },
      (err) => {
        setError(`Unable to get location: ${err.message}`);
        setLoading(false);
        toast.error("Failed to get your location");
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleOpenMaps = () => {
    if (coords) window.open(`https://www.google.com/maps?q=${coords.lat},${coords.lng}`, "_blank");
  };

  const handleOpenNearestHouseMaps = () => {
    if (nearestHouseQuery.data?.house) {
      const h = nearestHouseQuery.data.house;
      window.open(`https://www.google.com/maps/dir/?api=1&destination=${h.latitude},${h.longitude}`, "_blank");
    }
  };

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
            <h1 className="text-lg font-bold text-white drop-shadow">Locate Myself</h1>
            <p className="text-xs text-white/60">Find your current location</p>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-6">
        <div className="max-w-md mx-auto space-y-4">
          {/* Current Location Card */}
          <div className={`${glassCard} p-6 border-blue-400/30 shadow-[0_0_30px_rgba(59,130,246,0.25)]`}>
            <div className="flex items-start gap-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center flex-shrink-0 shadow-[0_0_15px_rgba(59,130,246,0.5)]">
                <Navigation className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-white">Your Location</h3>
                <p className="text-sm text-white/70">Current GPS coordinates</p>
              </div>
            </div>

            {loading && (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 text-blue-300 animate-spin" />
                <span className="ml-2 text-white/80">Getting your location...</span>
              </div>
            )}

            {error && (
              <div className="bg-red-500/10 border border-red-400/40 rounded-lg p-4 mb-4">
                <p className="text-sm text-red-200">{error}</p>
              </div>
            )}

            {coords && (
              <div className="bg-white/5 border border-white/10 rounded-lg p-4 space-y-3 backdrop-blur-sm">
                <div>
                  <p className="text-xs text-white/50 uppercase font-semibold">Latitude</p>
                  <p className="font-mono text-lg text-blue-300 font-semibold">{coords.lat.toFixed(6)}</p>
                </div>
                <div>
                  <p className="text-xs text-white/50 uppercase font-semibold">Longitude</p>
                  <p className="font-mono text-lg text-blue-300 font-semibold">{coords.lng.toFixed(6)}</p>
                </div>
                <div>
                  <p className="text-xs text-white/50 uppercase font-semibold">Accuracy</p>
                  <p className="text-sm text-white/85">±{coords.accuracy.toFixed(0)} meters</p>
                </div>
              </div>
            )}

            {coords && (
              <Button
                onClick={handleOpenMaps}
                className="w-full mt-4 bg-gradient-to-br from-blue-500 to-cyan-600 hover:from-blue-400 hover:to-cyan-500 text-white font-semibold py-2 shadow-[0_0_20px_rgba(59,130,246,0.5)]"
              >
                <MapPin className="w-4 h-4 mr-2" />
                View on Google Maps
              </Button>
            )}
          </div>

          {/* Nearest House Card */}
          {nearestHouseQuery.data?.found && nearestHouseQuery.data?.house && (
            <div className={`${glassCard} p-6 border-teal-400/30 shadow-[0_0_30px_rgba(20,184,166,0.3)]`}>
              <div className="flex items-start gap-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-[0_0_15px_rgba(20,184,166,0.5)]">
                  <MapPin className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-white">Nearest House</h3>
                  <p className="text-sm text-white/70">Closest house to your location</p>
                </div>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-lg p-4 space-y-3 backdrop-blur-sm">
                <div>
                  <p className="text-xs text-white/50 uppercase font-semibold">Smart Code</p>
                  <p className="font-mono font-bold text-lg text-teal-300">{nearestHouseQuery.data.house.sac}</p>
                </div>

                <div className="border-t border-white/10 pt-3">
                  <p className="text-xs text-white/50 uppercase font-semibold mb-2">Location Details</p>
                  <div className="space-y-1 text-sm text-white/85">
                    <p><span className="font-semibold text-white">Block:</span> {nearestHouseQuery.data.house.block}</p>
                    <p><span className="font-semibold text-white">Street:</span> {nearestHouseQuery.data.house.street}</p>
                    <p><span className="font-semibold text-white">Type:</span> {nearestHouseQuery.data.house.type}</p>
                    <p><span className="font-semibold text-white">Door:</span> {nearestHouseQuery.data.house.door}</p>
                  </div>
                </div>
              </div>

              <Button
                onClick={handleOpenNearestHouseMaps}
                className="w-full mt-4 bg-gradient-to-br from-teal-500 to-cyan-600 hover:from-teal-400 hover:to-cyan-500 text-white font-semibold py-2 shadow-[0_0_20px_rgba(20,184,166,0.5)]"
              >
                <MapPin className="w-4 h-4 mr-2" />
                Navigate to House
              </Button>
            </div>
          )}

          {!nearestHouseQuery.data?.found && coords && !nearestHouseQuery.isLoading && (
            <div className={`${glassCard} p-4 border-yellow-400/40`}>
              <p className="text-sm text-yellow-100">
                No houses found within the search radius. Try moving closer to a residential area.
              </p>
            </div>
          )}

          {coords && (
            <Button
              onClick={requestLocation}
              disabled={loading}
              variant="outline"
              className="w-full bg-white/5 border-white/20 text-white hover:bg-white/10 hover:text-white backdrop-blur-md"
            >
              {loading ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Updating...</>
              ) : (
                <><Navigation className="w-4 h-4 mr-2" />Refresh Location</>
              )}
            </Button>
          )}

          {!coords && !loading && (
            <Button
              onClick={requestLocation}
              className="w-full bg-gradient-to-br from-teal-500 to-cyan-600 hover:from-teal-400 hover:to-cyan-500 text-white font-semibold py-3 shadow-[0_0_20px_rgba(20,184,166,0.5)]"
            >
              <Navigation className="w-4 h-4 mr-2" />
              Get My Location
            </Button>
          )}
        </div>
      </main>
    </div>
  );
}
