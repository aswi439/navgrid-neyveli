import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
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

/**
 * PURE TYPOGRAPHIC STORYTELLING SEQUENCE (NO BOXES!):
 * Uses GPU-composited opacity & transform transitions (avoiding expensive filter: blur
 * animations) so typography stays 60fps across low-spec CPUs and mobile devices.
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
    <div className="relative flex flex-col justify-center min-h-[130px] sm:min-h-[160px] max-w-[480px] select-none overflow-visible pt-2 sm:pt-4 lg:pt-5">
      {/* Lightweight radial glow (no CSS filter: blur passes) */}
      <div
        aria-hidden="true"
        className="absolute -top-6 -left-8 w-56 h-40 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(0,240,255,0.12) 0%, rgba(0,245,160,0.05) 45%, transparent 72%)",
        }}
      />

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
              transition: { staggerChildren: 0.07, delayChildren: 0.04 },
            },
            exit: {
              opacity: 0,
              y: -8,
              transition: { duration: 0.3, ease: "easeInOut" },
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
                    hidden: { opacity: 0, y: 12 },
                    visible: { opacity: 1, y: 0 },
                  }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className={`leading-tight select-none ${
                    currentItem.isBrand
                      ? "font-outfit font-black tracking-tight uppercase text-2xl sm:text-3xl lg:text-[37px] bg-gradient-to-r from-[#00F5A0] via-[#00F0FF] to-[#38BDF8] bg-clip-text text-transparent"
                      : isSpecialHighlight
                      ? "font-outfit font-extrabold tracking-tight text-xl sm:text-2xl lg:text-[30px] bg-gradient-to-r from-teal-300 via-cyan-300 to-sky-400 bg-clip-text text-transparent"
                      : "font-outfit font-bold tracking-tight text-xl sm:text-2xl lg:text-[30px] text-slate-100"
                  }`}
                >
                  {word}
                </motion.span>
              );
            })}
          </div>

          {/* Subtitle / Description */}
          <motion.p
            variants={{
              hidden: { opacity: 0, y: 6 },
              visible: { opacity: 1, y: 0 },
            }}
            transition={{
              duration: 0.3,
              delay: currentItem.words.length * 0.07 + 0.08,
              ease: "easeOut",
            }}
            className="font-space font-medium tracking-[0.04em] text-[11px] sm:text-xs lg:text-[13px] text-cyan-200/90 mt-0.5 flex items-center gap-2"
          >
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-cyan-400 flex-shrink-0" />
            {currentItem.tagline}
          </motion.p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/**
 * FREE-FLOATING 3D CRYSTAL ORBS (7-ORB CONSTELLATION)
 * Uses compositor-only CSS transform keyframes (.orb-float-a/b/c) without
 * backdrop-blur over the WebGL canvas or heavy JS animation loops.
 */
interface FloatingOrbData {
  id: string;
  name: string;
  path: string;
  icon: React.ReactNode;
  positionClasses: string;
  floatClass: string;
  floatDelay: string;
  rimColor: string;
  coreGradient: string;
  hoverRing: string;
}

const FLOATING_ORBS: FloatingOrbData[] = [
  {
    id: "school",
    name: "Schools & Education",
    path: "/schools",
    icon: (
      <div className="relative flex items-center justify-center">
        <GraduationCap className="w-6 h-6 sm:w-7 sm:h-7 text-[#00F5A0]" />
        <Sparkles className="w-3 h-3 text-amber-300 absolute -top-1 -right-1" />
      </div>
    ),
    positionClasses: "top-3 left-4",
    floatClass: "orb-float-a",
    floatDelay: "0s",
    rimColor: "border-[#00F5A0]/55",
    coreGradient: "from-[#00F5A0]/30 via-[#052e16]/90 to-[#021208]",
    hoverRing: "group-hover:shadow-[0_0_24px_rgba(0,245,160,0.65)]",
  },
  {
    id: "admin",
    name: "Admin & NLC Offices",
    path: "/admin-offices",
    icon: (
      <div className="relative flex items-center justify-center">
        <Building2 className="w-6 h-6 sm:w-7 sm:h-7 text-[#38BDF8]" />
        <span className="w-1.5 h-1.5 rounded-full bg-sky-200 absolute -top-0.5 right-0" />
      </div>
    ),
    positionClasses: "top-1 left-40 sm:left-44",
    floatClass: "orb-float-b",
    floatDelay: "-1.6s",
    rimColor: "border-[#38BDF8]/55",
    coreGradient: "from-[#38BDF8]/30 via-[#0c2a52]/90 to-[#031326]",
    hoverRing: "group-hover:shadow-[0_0_24px_rgba(56,189,248,0.65)]",
  },
  {
    id: "hospital",
    name: "Hospitals & Medical",
    path: "/admin-offices/category/Medical",
    icon: (
      <div className="relative flex items-center justify-center">
        <HeartPulse className="w-6 h-6 sm:w-7 sm:h-7 text-[#FF2E93]" />
        <span className="w-1.5 h-1.5 rounded-full bg-pink-200 absolute top-0 right-0" />
      </div>
    ),
    positionClasses: "top-4 right-4 sm:right-5",
    floatClass: "orb-float-c",
    floatDelay: "-3.1s",
    rimColor: "border-[#FF007F]/55",
    coreGradient: "from-[#FF007F]/30 via-[#4c0519]/90 to-[#1a0208]",
    hoverRing: "group-hover:shadow-[0_0_24px_rgba(255,0,127,0.65)]",
  },
  {
    id: "shops",
    name: "Shops & Bazaar",
    path: "/shops",
    icon: (
      <div className="relative flex items-center justify-center">
        <ShoppingBag className="w-7 h-7 text-[#00F0FF]" />
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-300 absolute -top-1 left-1" />
      </div>
    ),
    positionClasses: "top-28 left-16 sm:left-20",
    floatClass: "orb-float-b",
    floatDelay: "-0.8s",
    rimColor: "border-[#00F0FF]/60",
    coreGradient: "from-[#00F0FF]/35 via-[#082f49]/90 to-[#02131e]",
    hoverRing: "group-hover:shadow-[0_0_24px_rgba(0,240,255,0.7)]",
  },
  {
    id: "parks",
    name: "Parks & Eco Recreation",
    path: "/parks",
    icon: (
      <div className="relative flex items-center justify-center">
        <Trees className="w-7 h-7 text-[#A3E635]" />
        <Sparkles className="w-3 h-3 text-emerald-300 absolute -top-1 -right-0.5" />
      </div>
    ),
    positionClasses: "top-26 right-12 sm:right-16",
    floatClass: "orb-float-a",
    floatDelay: "-2.4s",
    rimColor: "border-[#A3E635]/55",
    coreGradient: "from-[#A3E635]/30 via-[#1f3d10]/90 to-[#091704]",
    hoverRing: "group-hover:shadow-[0_0_24px_rgba(163,230,53,0.65)]",
  },
  {
    id: "petrol",
    name: "Fuel & Petrol",
    path: "/public-amenities/fuel",
    icon: (
      <div className="relative flex items-center justify-center">
        <Flame className="w-6 h-6 sm:w-7 sm:h-7 text-[#FFD000]" />
        <span className="w-1.5 h-1.5 rounded-full bg-amber-200 absolute -bottom-0.5 right-1" />
      </div>
    ),
    positionClasses: "bottom-3 left-6",
    floatClass: "orb-float-c",
    floatDelay: "-4.2s",
    rimColor: "border-[#FFD000]/55",
    coreGradient: "from-[#FFD000]/30 via-[#451a03]/90 to-[#1a0700]",
    hoverRing: "group-hover:shadow-[0_0_24px_rgba(255,208,0,0.65)]",
  },
  {
    id: "temple",
    name: "Temples & Worship",
    path: "/places-of-worship",
    icon: (
      <div className="relative flex items-center justify-center">
        <Landmark className="w-6 h-6 sm:w-7 sm:h-7 text-[#D946EF]" />
        <Sparkles className="w-3 h-3 text-fuchsia-300 absolute -top-1 -left-1" />
      </div>
    ),
    positionClasses: "bottom-2 right-6 sm:right-8",
    floatClass: "orb-float-a",
    floatDelay: "-5.0s",
    rimColor: "border-[#D946EF]/55",
    coreGradient: "from-[#D946EF]/30 via-[#3b0764]/90 to-[#140124]",
    hoverRing: "group-hover:shadow-[0_0_24px_rgba(217,70,239,0.65)]",
  },
];

export function UpperHUDRight() {
  const [hoveredOrb, setHoveredOrb] = useState<string | null>(null);
  const [, setLocation] = useLocation();

  const handleOrbClick = (orb: FloatingOrbData) => {
    setLocation(orb.path);
  };

  return (
    <div className="relative w-full h-[250px] sm:h-[280px] max-w-[460px] lg:ml-auto select-none overflow-visible">
      {/* Subtle static orbital guide ring */}
      <div
        aria-hidden="true"
        className="absolute inset-4 rounded-full border border-dashed border-cyan-400/15 pointer-events-none"
      />

      {/* 7 Free-Floating Crystal Orbs */}
      {FLOATING_ORBS.map((orb) => {
        const isHovered = hoveredOrb === orb.id;

        return (
          <div
            key={orb.id}
            style={{ animationDelay: orb.floatDelay }}
            className={`absolute ${orb.positionClasses} ${orb.floatClass} z-20`}
          >
            <button
              type="button"
              aria-label={orb.name}
              onClick={() => handleOrbClick(orb)}
              onMouseEnter={() => setHoveredOrb(orb.id)}
              onMouseLeave={() => setHoveredOrb(null)}
              onFocus={() => setHoveredOrb(orb.id)}
              onBlur={() => setHoveredOrb(null)}
              className="group relative cursor-pointer bg-transparent border-0 p-0 appearance-none rounded-full transition-transform duration-200 hover:scale-115 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              {/* Crystal Orb Body */}
              <div
                className={`relative w-14 h-14 sm:w-[66px] sm:h-[66px] rounded-full p-[2px] border-2 ${orb.rimColor} shadow-[0_6px_18px_rgba(0,0,0,0.75)] transition-shadow duration-200 ${orb.hoverRing}`}
              >
                {/* Inner Volumetric Radiant Core */}
                <div
                  className={`w-full h-full rounded-full bg-gradient-to-br ${orb.coreGradient} flex items-center justify-center relative overflow-hidden`}
                >
                  {/* Specular Glass Glint Reflection */}
                  <div className="absolute top-1 left-2 right-2 h-5 rounded-full bg-gradient-to-b from-white/35 via-white/10 to-transparent pointer-events-none" />

                  {/* Icon Symbol */}
                  <div className="relative z-10">{orb.icon}</div>
                </div>
              </div>

              {/* Micro Hover Tooltip */}
              {isHovered && (
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1 rounded-full bg-slate-950/95 border border-cyan-400/35 text-[11px] font-space font-medium tracking-wide text-cyan-100 whitespace-nowrap shadow-lg pointer-events-none z-50">
                  {orb.name}
                </div>
              )}
            </button>
          </div>
        );
      })}
    </div>
  );
}
