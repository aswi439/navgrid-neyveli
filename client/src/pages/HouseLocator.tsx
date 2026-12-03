import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, MapPin, Copy, Share2 } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { getBlocks, getStreets, getTypes, getDoors, getHouse } from "@/lib/houseData";

type Step = "blocks" | "streets" | "types" | "doors" | "result";

export default function HouseLocator() {
  const [, setLocation] = useLocation();
  const [step, setStep] = useState<Step>("blocks");
  const [selectedBlock, setSelectedBlock] = useState<string>("");
  const [selectedStreet, setSelectedStreet] = useState<string>("");
  const [selectedType, setSelectedType] = useState<string>("");
  const [selectedDoor, setSelectedDoor] = useState<string>("");

  // All data is bundled locally, so these are instant, synchronous lookups
  // (no network/backend required — this is what makes the app work offline).
  const blocksData = useMemo(() => getBlocks(), []);
  const streetsData = useMemo(
    () => (selectedBlock ? getStreets(selectedBlock) : []),
    [selectedBlock]
  );
  const typesData = useMemo(
    () => (selectedBlock && selectedStreet ? getTypes(selectedBlock, selectedStreet) : []),
    [selectedBlock, selectedStreet]
  );
  const doorsData = useMemo(
    () =>
      selectedBlock && selectedStreet && selectedType
        ? getDoors(selectedBlock, selectedStreet, selectedType)
        : [],
    [selectedBlock, selectedStreet, selectedType]
  );
  const houseResult = useMemo(
    () =>
      step === "result" && selectedDoor
        ? getHouse(selectedBlock, selectedStreet, selectedType, selectedDoor)
        : null,
    [step, selectedBlock, selectedStreet, selectedType, selectedDoor]
  );

  // Mimic the previous query objects' shape so the JSX below needs minimal changes
  const blocksQuery = { data: blocksData, isLoading: false };
  const streetsQuery = { data: streetsData, isLoading: false };
  const typesQuery = { data: typesData, isLoading: false };
  const doorsQuery = { data: doorsData, isLoading: false };
  const houseQuery = { data: houseResult };

  // Hidden blocks (no data / coming soon) — kept out of the locator UI per product decision.
  const HIDDEN_BLOCKS = new Set(["14", "30", "31", "32"]);

  // List of selectable blocks, excluding the hidden ones above.
  const allBlocks = useMemo(() => {
    const blocksWithData = blocksQuery.data || [];
    const blockMap = new Map(blocksWithData.map(b => [b.blockNumber, b]));

    const result = [];
    for (let i = 1; i <= 32; i++) {
      const blockNum = String(i);
      if (HIDDEN_BLOCKS.has(blockNum)) continue;
      const existing = blockMap.get(blockNum);
      result.push(existing || {
        blockNumber: blockNum,
        blockName: `Block ${blockNum}`,
        hasData: false,
      });
    }
    return result;
  }, [blocksQuery.data]);

  const handleBlockSelect = (blockNumber: string) => {
    const block = allBlocks.find(b => b.blockNumber === blockNumber);
    if (!block?.hasData) {
      toast.info("This block is coming soon!");
      return;
    }
    setSelectedBlock(blockNumber);
    setSelectedStreet("");
    setSelectedType("");
    setSelectedDoor("");
    setStep("streets");
  };

  const handleStreetSelect = (streetName: string) => {
    setSelectedStreet(streetName);
    setSelectedType("");
    setSelectedDoor("");
    setStep("types");
  };

  const handleTypeSelect = (type: string) => {
    setSelectedType(type);
    setSelectedDoor("");
    setStep("doors");
  };

  const handleDoorSelect = (door: string) => {
    setSelectedDoor(door);
    setStep("result");
  };

  const handleBack = () => {
    if (step === "streets") {
      setSelectedBlock("");
      setStep("blocks");
    } else if (step === "types") {
      setSelectedStreet("");
      setStep("streets");
    } else if (step === "doors") {
      setSelectedType("");
      setStep("types");
    } else if (step === "result") {
      setSelectedDoor("");
      setStep("doors");
    }
  };

  const handleCopySAC = () => {
    if (houseQuery.data?.sac) {
      navigator.clipboard.writeText(houseQuery.data.sac);
      toast.success("Smart Code copied to clipboard!");
    }
  };

  const handleShareAddress = async () => {
    if (!houseQuery.data) return;

    const shareText = `I found a house at ${houseQuery.data.sac} in Neyveli Township. Block ${houseQuery.data.block}, ${houseQuery.data.street}, Type ${houseQuery.data.type}, Door ${houseQuery.data.door}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: "Neyveli House Location",
          text: shareText,
        });
      } catch (error) {
        console.log("Share cancelled");
      }
    } else {
      navigator.clipboard.writeText(shareText);
      toast.success("Address copied to clipboard!");
    }
  };

  const handleOpenMaps = () => {
    if (houseQuery.data) {
      if (houseQuery.data.latitude == null || houseQuery.data.longitude == null) {
        toast.error("No coordinates available for this house");
        return;
      }
      const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${houseQuery.data.latitude},${houseQuery.data.longitude}`;
      window.open(mapsUrl, "_blank");
    }
  };

  return (
    <div className="min-h-screen bg-transparent flex flex-col">
      {/* Header */}
      <header className="bg-white/10 backdrop-blur-md border-b border-white/20 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center gap-3">
          <button
            onClick={step === "blocks" ? () => setLocation("/") : handleBack}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors text-white"
            aria-label="Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <h1 className="text-lg font-bold text-white drop-shadow-md">Locate House</h1>
            <p className="text-xs text-gray-300 drop-shadow-sm">
              {step === "blocks" && "Select a block"}
              {step === "streets" && `Block ${selectedBlock} - Select a street`}
              {step === "types" && `${selectedStreet} - Select house type`}
              {step === "doors" && `Type ${selectedType} - Select door number`}
              {step === "result" && "House found!"}
            </p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Blocks Step */}
          {step === "blocks" && (
            <div className="space-y-6">
              <h2 className="font-bold text-white drop-shadow-md text-2xl mb-6">Select a Block</h2>
              {blocksQuery.isLoading && <p className="text-center text-gray-300">Loading blocks...</p>}
              <div className="grid grid-cols-8 gap-3">
                {allBlocks.map((block) => (
                  <div
                    key={block.blockNumber}
                    onClick={() => handleBlockSelect(block.blockNumber)}
                    className={`group relative p-[2px] rounded-[12px] cursor-pointer transition-all ${
                      block.hasData ? "hover:scale-110" : "opacity-50 cursor-not-allowed"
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
                      <div className="absolute bottom-0 left-0 w-[30px] h-[40%] rounded-[12px] transition-all duration-300 ease-out 
                        bg-[radial-gradient(circle_40px_at_0%_100%,_#3fff75,_#00ff8050,_transparent)] 
                        shadow-[-2px_9px_30px_#00ff2d40] 
                        group-hover:w-[50px] group-hover:shadow-[-4px_1px_35px_#00ff2d60]" />
                    )}

                    <div className="relative px-3 py-4 group-hover:scale-105 rounded-[10px] text-white bg-[radial-gradient(circle_60px_at_80%_-50%,_rgba(119,119,119,0.2),_rgba(15,17,17,0.6))] z-10 transition-all duration-300 backdrop-blur-sm border border-white/10 text-center">
                      <h3 className="font-bold text-lg">{block.blockNumber}</h3>
                      <p className="text-xs text-gray-300">{block.hasData ? "✓" : "•"}</p>
                      <div className="absolute inset-0 rounded-[10px] bg-[radial-gradient(circle_40px_at_0%_100%,_#00e1ff1a,_#0000ff11,_transparent)] z-[-1]" />
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-gray-300 text-center mt-4">✓ = Data available | • = Coming soon</p>
            </div>
          )}

          {/* Streets Step */}
          {step === "streets" && (
            <div className="space-y-4">
              <h2 className="font-bold text-white drop-shadow-md text-2xl mb-6">Select a Street</h2>
              {streetsQuery.isLoading && <p className="text-center text-gray-300">Loading streets...</p>}
              <div className="space-y-3">
                {streetsQuery.data?.map((street) => (
                  <div
                    key={street.streetName}
                    onClick={() => handleStreetSelect(street.streetName)}
                    className="group relative p-[2px] rounded-[14px] cursor-pointer transition-all hover:scale-105"
                    style={{
                      background: "radial-gradient(circle 80px at 80% -10%, rgba(255,255,255,0.1), rgba(24,27,27,0.3))",
                    }}
                  >
                    <div className="absolute top-0 right-0 w-[65%] h-[60%] rounded-[100px] shadow-[0_0_20px_rgba(255,255,255,0.2)] group-hover:shadow-[0_0_40px_rgba(255,255,255,0.3)] transition-all duration-300 ease-out -z-10" />

                    <div className="absolute bottom-0 left-0 w-[50px] h-[50%] rounded-[14px] transition-all duration-300 ease-out 
                      bg-[radial-gradient(circle_60px_at_0%_100%,_#3fff75,_#00ff8050,_transparent)] 
                      shadow-[-2px_9px_40px_#00ff2d40] 
                      group-hover:w-[80px] group-hover:shadow-[-4px_1px_45px_#00ff2d60]" />

                    <div className="relative px-6 py-4 group-hover:scale-105 rounded-[12px] text-white bg-[radial-gradient(circle_80px_at_80%_-50%,_rgba(119,119,119,0.2),_rgba(15,17,17,0.6))] z-10 transition-all duration-300 backdrop-blur-sm border border-white/10">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold text-white">{street.streetName}</h3>
                          <p className="text-xs text-gray-300">Code: {street.streetCode}</p>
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

          {/* Types Step */}
          {step === "types" && (
            <div className="space-y-4">
              <h2 className="font-bold text-white drop-shadow-md text-2xl mb-6">Select House Type</h2>
              {typesQuery.isLoading && <p className="text-center text-gray-300">Loading types...</p>}
              <div className="grid grid-cols-3 gap-4">
                {typesQuery.data?.map((type) => (
                  <div
                    key={type}
                    onClick={() => handleTypeSelect(type)}
                    className="group relative p-[2px] rounded-[14px] cursor-pointer transition-all hover:scale-110"
                    style={{
                      background: "radial-gradient(circle 80px at 80% -10%, rgba(255,255,255,0.1), rgba(24,27,27,0.3))",
                    }}
                  >
                    <div className="absolute top-0 right-0 w-[65%] h-[60%] rounded-[100px] shadow-[0_0_20px_rgba(255,255,255,0.2)] group-hover:shadow-[0_0_40px_rgba(255,255,255,0.3)] transition-all duration-300 ease-out -z-10" />

                    <div className="absolute bottom-0 left-0 w-[50px] h-[50%] rounded-[14px] transition-all duration-300 ease-out 
                      bg-[radial-gradient(circle_60px_at_0%_100%,_#3fff75,_#00ff8050,_transparent)] 
                      shadow-[-2px_9px_40px_#00ff2d40] 
                      group-hover:w-[80px] group-hover:shadow-[-4px_1px_45px_#00ff2d60]" />

                    <div className="relative px-6 py-4 group-hover:scale-110 rounded-[12px] text-white bg-[radial-gradient(circle_80px_at_80%_-50%,_rgba(119,119,119,0.2),_rgba(15,17,17,0.6))] z-10 transition-all duration-300 backdrop-blur-sm border border-white/10 text-center">
                      <h3 className="font-bold text-lg text-teal-300">{type}</h3>
                      <div className="absolute inset-0 rounded-[12px] bg-[radial-gradient(circle_60px_at_0%_100%,_#00e1ff1a,_#0000ff11,_transparent)] z-[-1]" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Doors Step */}
          {step === "doors" && (
            <div className="space-y-4">
              <h2 className="font-bold text-white drop-shadow-md text-2xl mb-6">Select Door Number</h2>
              {doorsQuery.isLoading && <p className="text-center text-gray-300">Loading doors...</p>}
              <div className="grid grid-cols-6 gap-2">
                {doorsQuery.data?.map((door) => (
                  <div
                    key={door.door}
                    onClick={() => handleDoorSelect(door.door)}
                    className="group relative p-[2px] rounded-[12px] cursor-pointer transition-all hover:scale-110"
                    style={{
                      background: "radial-gradient(circle 60px at 80% -10%, rgba(255,255,255,0.1), rgba(24,27,27,0.3))",
                    }}
                  >
                    <div className="absolute top-0 right-0 w-[50%] h-[50%] rounded-[80px] shadow-[0_0_15px_rgba(255,255,255,0.2)] group-hover:shadow-[0_0_30px_rgba(255,255,255,0.3)] transition-all duration-300 ease-out -z-10" />

                    <div className="absolute bottom-0 left-0 w-[30px] h-[40%] rounded-[12px] transition-all duration-300 ease-out 
                      bg-[radial-gradient(circle_40px_at_0%_100%,_#3fff75,_#00ff8050,_transparent)] 
                      shadow-[-2px_9px_30px_#00ff2d40] 
                      group-hover:w-[50px] group-hover:shadow-[-4px_1px_35px_#00ff2d60]" />

                    <div className="relative px-3 py-4 group-hover:scale-110 rounded-[10px] text-white bg-[radial-gradient(circle_60px_at_80%_-50%,_rgba(119,119,119,0.2),_rgba(15,17,17,0.6))] z-10 transition-all duration-300 backdrop-blur-sm border border-white/10 text-center">
                      <p className="font-semibold text-white">{door.door}</p>
                      <div className="absolute inset-0 rounded-[10px] bg-[radial-gradient(circle_40px_at_0%_100%,_#00e1ff1a,_#0000ff11,_transparent)] z-[-1]" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Result Step */}
          {step === "result" && houseQuery.data && (
            <div className="space-y-4">
              <div className="relative p-[2px] rounded-[16px]" style={{
                background: "radial-gradient(circle 100px at 80% -10%, rgba(255,255,255,0.15), rgba(24,27,27,0.4))",
              }}>
                <div className="absolute top-0 right-0 w-[70%] h-[70%] rounded-[120px] shadow-[0_0_30px_rgba(255,255,255,0.3)] -z-10" />

                <div className="relative px-6 py-6 rounded-[14px] text-white bg-[radial-gradient(circle_100px_at_80%_-50%,_rgba(119,119,119,0.2),_rgba(15,17,17,0.7))] z-10 backdrop-blur-md border border-white/10">
                  <div className="flex items-start gap-3 mb-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-teal-400 to-teal-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-lg">
                      <MapPin className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white">House Found!</h3>
                      <p className="text-sm text-gray-300">Your destination is ready</p>
                    </div>
                  </div>

                  <div className="space-y-3 bg-white/10 rounded-lg p-4 backdrop-blur-sm border border-white/10">
                    <div>
                      <p className="text-xs text-gray-300 uppercase font-semibold">Smart Code</p>
                      <div className="flex items-center gap-2 mt-1">
                        <p className="font-mono font-bold text-lg text-teal-300">{houseQuery.data.sac}</p>
                        <button
                          onClick={handleCopySAC}
                          className="p-2 hover:bg-white/20 rounded transition-colors text-gray-300"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="border-t border-white/10 pt-3">
                      <p className="text-xs text-gray-300 uppercase font-semibold mb-2">Location Details</p>
                      <div className="space-y-1 text-sm text-gray-200">
                        <p><span className="font-semibold">Block:</span> {houseQuery.data.block}</p>
                        <p><span className="font-semibold">Street:</span> {houseQuery.data.street}</p>
                        <p><span className="font-semibold">Type:</span> {houseQuery.data.type}</p>
                        <p><span className="font-semibold">Door:</span> {houseQuery.data.door}</p>
                        {houseQuery.data.latitude != null && houseQuery.data.longitude != null && (
                          <p><span className="font-semibold">Coordinates:</span> {Number(houseQuery.data.latitude).toFixed(4)}, {Number(houseQuery.data.longitude).toFixed(4)}</p>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="absolute inset-0 rounded-[14px] bg-[radial-gradient(circle_80px_at_0%_100%,_#00e1ff1a,_#0000ff11,_transparent)] z-[-1]" />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2">
                <Button
                  onClick={handleOpenMaps}
                  className="w-full bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white font-semibold py-3 shadow-lg"
                >
                  <MapPin className="w-4 h-4 mr-2" />
                  Open in Google Maps
                </Button>
                <Button
                  onClick={handleShareAddress}
                  className="w-full bg-white/10 hover:bg-white/20 text-white font-semibold py-3 border border-white/20 backdrop-blur-sm"
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  Share Address
                </Button>
                <Button
                  onClick={() => setLocation("/")}
                  className="w-full bg-white/10 hover:bg-white/20 text-white font-semibold py-3 border border-white/20 backdrop-blur-sm"
                >
                  Back to Home
                </Button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
