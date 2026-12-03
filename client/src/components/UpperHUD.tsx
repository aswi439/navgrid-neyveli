import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Flame,
  ShoppingBag,
  GraduationCap,
  Sparkles,
  HeartPulse,
  Landmark,
  Building2,
  Trees,
} from "lucide-react";
import { toast } from "sonner";

/**
 * PURE TYPOGRAPHIC STORYTELLING SEQUENCE (NO BOXES!):
 * Words appear one by one with cinematic staggered fade-ins and dissolves,
 * cycling through the brand, the greeting, and core township & website features.
 */
interface StoryPhrase {
  words: string[];
  tagline: string;
  isBrand?: boolean;
}

const STORY_PHRASES: StoryPhrase[] = [
  {
    words: ["NEYVELI", "NAVIGATOR"],
    tagline: "Autonomous Spatial Intelligence & Quarters Discovery",
    isBrand: true,
  },
  {
    words: ["Hi,", "I", "am", "your", "Neyveli", "Navigator"],
    tagline: "Your AI companion for the entire township",
  },
  {
    words: ["20,000+", "NLC", "Residential", "Quarters"],
    tagline: "Precision door-to-door house search across all blocks",
  },
  {
    words: ["32", "Residential", "Blocks", "Mapped"],
    tagline: "Complete spatial coverage across every colony & sector",
  },
  {
    words: ["Smart", "Address", "Codes", "(SAC)"],
    tagline: "Instant 6-character geocoding for pinpoint navigation",
  },
  {
    words: ["Hospitals,", "Schools,", "Shops", "&", "Offices"],
    tagline: "Direct navigation to NLC General Hospital, CAMPS & markets",
  },
  {
    words: ["Real-Time", "Multilingual", "Voice", "AI"],
    tagline: "Speak naturally in Tamil or English for live guidance",
  },
];

export function UpperHUDLeft() {
  const [currentIdx, setCurrentIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % STORY_PHRASES.length);
    }, 4200);
    return () => clearInterval(timer);
  }, []);

  const currentItem = STORY_PHRASES[currentIdx];

  return (
    <div className="relative flex flex-col justify-center min-h-[140px] sm:min-h-[170px] max-w-[480px] select-none overflow-visible pt-2.5 sm:pt-4 lg:pt-5">
      {/* Soft ambient back-glow in zero gravity (no hard box) */}
      <div className="absolute -top-4 -left-6 w-36 h-36 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
      <div className="absolute top-12 right-10 w-28 h-28 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

      {/* Words appear one by one with staggered kinetic float (NO BOXES!) */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIdx}
          initial="hidden"
          animate="visible"
          exit="exit"
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: { staggerChildren: 0.08, delayChildren: 0.05 },
            },
            exit: {
              opacity: 0,
              y: -10,
              filter: "blur(8px)",
              transition: { duration: 0.45, ease: "easeInOut" },
            },
          }}
          className="flex flex-col gap-2 z-10"
        >
          {/* Main Headline Words Appearing One by One */}
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            {currentItem.words.map((word, wIdx) => {
              const isSpecialHighlight =
                word === "Navigator" ||
                word === "20,000+" ||
                word === "32" ||
                word === "(SAC)" ||
                word === "AI";

              return (
                <motion.span
                  key={`${currentIdx}-${wIdx}`}
                  variants={{
                    hidden: { opacity: 0, y: 14, filter: "blur(6px)" },
                    visible: { opacity: 1, y: 0, filter: "blur(0px)" },
                  }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  className={`leading-tight select-none transition-all duration-300 ${
                    currentItem.isBrand
                      ? "font-outfit font-black tracking-tight uppercase text-2xl sm:text-3xl lg:text-[37px] bg-gradient-to-r from-[#00F5A0] via-[#00F0FF] to-[#38BDF8] bg-clip-text text-transparent drop-shadow-[0_0_28px_rgba(0,245,160,0.4)]"
                      : isSpecialHighlight
                      ? "font-outfit font-extrabold tracking-tight text-xl sm:text-2xl lg:text-[30px] bg-gradient-to-r from-teal-300 via-cyan-300 to-sky-400 bg-clip-text text-transparent drop-shadow-[0_0_22px_rgba(0,240,255,0.4)]"
                      : "font-outfit font-bold tracking-tight text-xl sm:text-2xl lg:text-[30px] bg-gradient-to-b from-white via-slate-100 to-slate-200 bg-clip-text text-transparent drop-shadow-[0_2px_18px_rgba(255,255,255,0.3)]"
                  }`}
                >
                  {word}
                </motion.span>
              );
            })}
          </div>

          {/* Subtitle / Description Appearing Smoothly */}
          <motion.p
            variants={{
              hidden: { opacity: 0, y: 8, filter: "blur(4px)" },
              visible: { opacity: 1, y: 0, filter: "blur(0px)" },
            }}
            transition={{
              duration: 0.4,
              delay: currentItem.words.length * 0.08 + 0.1,
              ease: "easeOut",
            }}
            className="font-space font-medium tracking-[0.04em] text-[11px] sm:text-xs lg:text-[13px] text-cyan-200/90 mt-0.5 drop-shadow-[0_2px_10px_rgba(0,240,255,0.25)] flex items-center gap-2"
          >
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee] animate-pulse" />
            {currentItem.tagline}
          </motion.p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/**
 * FREE-FLOATING 3D GLASS CRYSTAL ORBS (7-ORB BALANCED CONSTELLATION)
 * 
 * Features:
 * - 7 organic zero-gravity crystal orbs spread harmoniously across the canvas.
 * - Each orb bobs, drifts, and wobbles on unique multi-axis frequencies.
 * - Redesigned 3D spherical glass crystal badges with sculpted neon icons:
 *   1. 🏫 Schools: Emerald Crystal Sphere with 3D Graduation Mortarboard + Orbiting Star
 *   2. 🏢 Admin & Offices: Royal Cobalt Crystal Sphere with 3D Headquarters Spire
 *   3. 🏥 Hospitals: Ruby Crystal Sphere with 3D Heartbeat Pulse & Medical Cross
 *   4. 🛒 Shops & Bazaar: Electric Cyan Crystal Sphere with 3D Holographic Shopping Bag
 *   5. 🌳 Parks & Recreation: Vivid Lime Crystal Sphere with 3D Eco Tree & Sparkle
 *   6. ⛽ Fuel & Petrol: Solar Gold Crystal Sphere with 3D Radiant Flame
 *   7. 🛕 Temples & Worship: Amethyst Crystal Sphere with 3D Sacred Spire Monument
 * - Zero words on the orbs! Clean, radiant, volumetric glass spheres with micro-tooltips on hover.
 */
interface FloatingOrbData {
  id: string;
  name: string;
  query: string;
  icon: React.ReactNode;
  positionClasses: string;
  wobbleX: number[];
  wobbleY: number[];
  wobbleRotate: number[];
  duration: number;
  rimColor: string;
  coreGradient: string;
  glowShadow: string;
  orbitRingColor: string;
}

const FLOATING_ORBS: FloatingOrbData[] = [
  // Top Row (Left, Center, Right)
  {
    id: "school",
    name: "Schools & Education",
    query: "Find schools and educational institutes in Neyveli",
    icon: (
      <div className="relative flex items-center justify-center">
        <GraduationCap
          className="w-7 h-7 text-[#00F5A0]"
          style={{
            filter: "drop-shadow(0 0 10px #00F5A0) drop-shadow(0 0 20px #00D9F5)",
          }}
        />
        <Sparkles className="w-3 h-3 text-amber-300 absolute -top-1 -right-1 animate-pulse" />
      </div>
    ),
    positionClasses: "top-3 left-4",
    wobbleX: [0, 10, -8, 7, 0],
    wobbleY: [0, -14, 8, -10, 0],
    wobbleRotate: [0, 7, -6, 5, 0],
    duration: 7.2,
    rimColor: "border-[#00F5A0]/50 shadow-[0_0_20px_rgba(0,245,160,0.4)]",
    coreGradient: "from-[#00F5A0]/30 via-[#052e16]/80 to-[#021208]/90",
    glowShadow: "shadow-[0_0_35px_rgba(0,245,160,0.7),0_12px_24px_rgba(0,0,0,0.8)]",
    orbitRingColor: "border-[#00F5A0]/30",
  },
  {
    id: "admin",
    name: "Admin & NLC Offices",
    query: "Where is NLC Corporate Office and CAMPS administrative offices?",
    icon: (
      <div className="relative flex items-center justify-center">
        <Building2
          className="w-7 h-7 text-[#38BDF8]"
          style={{
            filter: "drop-shadow(0 0 10px #38BDF8) drop-shadow(0 0 20px #2563EB)",
          }}
        />
        <span className="w-1.5 h-1.5 rounded-full bg-sky-200 absolute -top-0.5 right-0 animate-ping" />
      </div>
    ),
    positionClasses: "top-1 left-44",
    wobbleX: [0, -8, 12, -6, 0],
    wobbleY: [0, 12, -10, 8, 0],
    wobbleRotate: [0, -6, 8, -5, 0],
    duration: 8.0,
    rimColor: "border-[#38BDF8]/50 shadow-[0_0_20px_rgba(56,189,248,0.4)]",
    coreGradient: "from-[#38BDF8]/30 via-[#0c2a52]/80 to-[#031326]/90",
    glowShadow: "shadow-[0_0_35px_rgba(56,189,248,0.7),0_12px_24px_rgba(0,0,0,0.8)]",
    orbitRingColor: "border-[#38BDF8]/30",
  },
  {
    id: "hospital",
    name: "Hospitals & Medical",
    query: "How do I reach NLC General Hospital?",
    icon: (
      <div className="relative flex items-center justify-center">
        <HeartPulse
          className="w-7 h-7 text-[#FF007F]"
          style={{
            filter: "drop-shadow(0 0 10px #FF007F) drop-shadow(0 0 20px #F72585)",
          }}
        />
        <span className="w-1.5 h-1.5 rounded-full bg-white absolute top-0 right-0 animate-ping" />
      </div>
    ),
    positionClasses: "top-4 right-5",
    wobbleX: [0, -12, 7, -9, 0],
    wobbleY: [0, 14, -10, 12, 0],
    wobbleRotate: [0, -8, 6, -5, 0],
    duration: 8.4,
    rimColor: "border-[#FF007F]/50 shadow-[0_0_20px_rgba(255,0,127,0.4)]",
    coreGradient: "from-[#FF007F]/30 via-[#4c0519]/80 to-[#1a0208]/90",
    glowShadow: "shadow-[0_0_35px_rgba(255,0,127,0.7),0_12px_24px_rgba(0,0,0,0.8)]",
    orbitRingColor: "border-[#FF007F]/30",
  },

  // Middle Row (Left-Center & Right-Center)
  {
    id: "shops",
    name: "Shops & Bazaar",
    query: "Show directions to Main Bazaar shops and commercial complex",
    icon: (
      <div className="relative flex items-center justify-center">
        <ShoppingBag
          className="w-8 h-8 text-[#00F0FF]"
          style={{
            filter: "drop-shadow(0 0 10px #00F0FF) drop-shadow(0 0 22px #0072FF)",
          }}
        />
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-300 absolute -top-1 left-1 animate-pulse" />
      </div>
    ),
    positionClasses: "top-28 left-20",
    wobbleX: [0, 9, -12, 6, 0],
    wobbleY: [0, -12, 14, -7, 0],
    wobbleRotate: [0, 6, -7, 5, 0],
    duration: 6.8,
    rimColor: "border-[#00F0FF]/60 shadow-[0_0_25px_rgba(0,240,255,0.5)]",
    coreGradient: "from-[#00F0FF]/35 via-[#082f49]/80 to-[#02131e]/90",
    glowShadow: "shadow-[0_0_40px_rgba(0,240,255,0.8),0_14px_28px_rgba(0,0,0,0.85)]",
    orbitRingColor: "border-[#00F0FF]/40",
  },
  {
    id: "parks",
    name: "Parks & Eco Recreation",
    query: "Find parks, eco parks, thermal park and recreation areas in Neyveli",
    icon: (
      <div className="relative flex items-center justify-center">
        <Trees
          className="w-8 h-8 text-[#A3E635]"
          style={{
            filter: "drop-shadow(0 0 10px #A3E635) drop-shadow(0 0 20px #10B981)",
          }}
        />
        <Sparkles className="w-3 h-3 text-emerald-300 absolute -top-1 -right-0.5 animate-pulse" />
      </div>
    ),
    positionClasses: "top-26 right-16",
    wobbleX: [0, -10, 8, -7, 0],
    wobbleY: [0, 10, -12, 8, 0],
    wobbleRotate: [0, -7, 6, -6, 0],
    duration: 7.5,
    rimColor: "border-[#A3E635]/50 shadow-[0_0_20px_rgba(163,230,53,0.4)]",
    coreGradient: "from-[#A3E635]/30 via-[#1f3d10]/80 to-[#091704]/90",
    glowShadow: "shadow-[0_0_35px_rgba(163,230,53,0.7),0_12px_24px_rgba(0,0,0,0.8)]",
    orbitRingColor: "border-[#A3E635]/30",
  },

  // Bottom Row (Left & Right)
  {
    id: "petrol",
    name: "Fuel & Petrol",
    query: "Locate nearest petrol bunk and fuel station in Neyveli",
    icon: (
      <div className="relative flex items-center justify-center">
        <Flame
          className="w-7 h-7 text-[#FFD000]"
          style={{
            filter: "drop-shadow(0 0 10px #FFD000) drop-shadow(0 0 20px #FF5100)",
          }}
        />
        <span className="w-1.5 h-1.5 rounded-full bg-amber-200 absolute -bottom-0.5 right-1 animate-ping" />
      </div>
    ),
    positionClasses: "bottom-3 left-6",
    wobbleX: [0, -11, 9, -6, 0],
    wobbleY: [0, 12, -14, 8, 0],
    wobbleRotate: [0, -7, 5, -6, 0],
    duration: 7.6,
    rimColor: "border-[#FFD000]/50 shadow-[0_0_20px_rgba(255,208,0,0.4)]",
    coreGradient: "from-[#FFD000]/30 via-[#451a03]/80 to-[#1a0700]/90",
    glowShadow: "shadow-[0_0_35px_rgba(255,208,0,0.7),0_12px_24px_rgba(0,0,0,0.8)]",
    orbitRingColor: "border-[#FFD000]/30",
  },
  {
    id: "temple",
    name: "Temples & Worship",
    query: "Find temples, churches and places of worship in Neyveli",
    icon: (
      <div className="relative flex items-center justify-center">
        <Landmark
          className="w-7 h-7 text-[#D946EF]"
          style={{
            filter: "drop-shadow(0 0 10px #D946EF) drop-shadow(0 0 20px #8B5CF6)",
          }}
        />
        <Sparkles className="w-3 h-3 text-fuchsia-300 absolute -top-1 -left-1 animate-pulse" />
      </div>
    ),
    positionClasses: "bottom-2 right-8",
    wobbleX: [0, 12, -9, 7, 0],
    wobbleY: [0, -11, 13, -6, 0],
    wobbleRotate: [0, 8, -5, 6, 0],
    duration: 8.2,
    rimColor: "border-[#D946EF]/50 shadow-[0_0_20px_rgba(217,70,239,0.4)]",
    coreGradient: "from-[#D946EF]/30 via-[#3b0764]/80 to-[#140124]/90",
    glowShadow: "shadow-[0_0_35px_rgba(217,70,239,0.7),0_12px_24px_rgba(0,0,0,0.8)]",
    orbitRingColor: "border-[#D946EF]/30",
  },
];

export function UpperHUDRight() {
  const [hoveredOrb, setHoveredOrb] = useState<string | null>(null);

  const handleOrbClick = (orb: FloatingOrbData) => {
    toast.info(`Navigating to ${orb.name}...`, {
      description: "Opening Neyveli Voice & AI Assistant...",
      duration: 2200,
    });
    window.dispatchEvent(
      new CustomEvent("nn-open-chat", {
        detail: { query: orb.query },
      })
    );
  };

  return (
    <div className="relative w-full h-[270px] sm:h-[285px] max-w-[460px] lg:ml-auto select-none overflow-visible">
      {/* Ambient background holographic gyroscope ring floating in space */}
      <div
        className="absolute inset-3 rounded-full border border-dashed border-cyan-400/20 pointer-events-none"
        style={{
          transform: "rotateX(65deg) rotateY(15deg)",
          animation: "spin 35s linear infinite",
        }}
      />

      {/* 7 Free-Floating 3D Crystal Orbs (Wobbling organically in zero gravity) */}
      {FLOATING_ORBS.map((orb) => {
        const isHovered = hoveredOrb === orb.id;

        return (
          <motion.div
            key={orb.id}
            onClick={() => handleOrbClick(orb)}
            onMouseEnter={() => setHoveredOrb(orb.id)}
            onMouseLeave={() => setHoveredOrb(null)}
            animate={{
              x: isHovered ? 0 : orb.wobbleX,
              y: isHovered ? -8 : orb.wobbleY,
              rotate: isHovered ? 0 : orb.wobbleRotate,
              scale: isHovered ? 1.25 : 1,
            }}
            transition={{
              x: { duration: orb.duration, repeat: Infinity, ease: "easeInOut" },
              y: { duration: orb.duration, repeat: Infinity, ease: "easeInOut" },
              rotate: { duration: orb.duration, repeat: Infinity, ease: "easeInOut" },
              scale: { duration: 0.25 },
            }}
            className={`absolute ${orb.positionClasses} cursor-pointer z-20 group`}
          >
            {/* 3D Glass Crystal Orb Body */}
            <div
              className={`relative w-16 h-16 sm:w-[68px] sm:h-[68px] rounded-full p-[3px] border-2 ${orb.rimColor} backdrop-blur-xl transition-all duration-300 ${
                isHovered ? orb.glowShadow : "shadow-[0_8px_20px_rgba(0,0,0,0.7)]"
              }`}
            >
              {/* Outer Tilted Orbit Ring */}
              <div
                className={`absolute -inset-2.5 rounded-full border border-dashed ${orb.orbitRingColor} pointer-events-none`}
                style={{
                  transform: "rotateX(60deg) rotateZ(30deg)",
                  animation: isHovered ? "spin 4s linear infinite" : "spin 14s linear infinite",
                }}
              />

              {/* Inner Volumetric Radiant Core */}
              <div
                className={`w-full h-full rounded-full bg-gradient-to-br ${orb.coreGradient} flex items-center justify-center relative overflow-hidden`}
              >
                {/* Upper Spherical Glass Glint Reflection */}
                <div className="absolute top-1 left-2 right-2 h-6 rounded-full bg-gradient-to-b from-white/40 via-white/10 to-transparent pointer-events-none" />

                {/* Bottom Refractive Ring */}
                <div className="absolute bottom-1 inset-x-2.5 h-2 rounded-full bg-white/10 blur-xs pointer-events-none" />

                {/* Sculpted 3D Icon Symbol with Neon Bloom */}
                <div className="relative z-10 transform group-hover:scale-115 transition-transform duration-300">
                  {orb.icon}
                </div>
              </div>
            </div>

            {/* Micro Hover Tooltip */}
            <AnimatePresence>
              {isHovered && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.15 }}
                  className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1 rounded-full bg-slate-950/95 border border-cyan-400/30 text-[11px] font-space font-medium tracking-wide text-cyan-100 whitespace-nowrap shadow-[0_0_20px_rgba(0,240,255,0.25)] pointer-events-none z-50 backdrop-blur-md"
                >
                  {orb.name}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}
