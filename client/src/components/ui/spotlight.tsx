import React from "react";
import { cn } from "@/lib/utils";

type SpotlightProps = {
  className?: string;
  fill?: string;
};

/**
 * Lightweight CSS radial spotlight (replaces expensive full-screen SVG GaussianBlur filter
 * so low-spec CPUs/GPUs render the backdrop glow at zero frame cost).
 */
export const Spotlight = ({ className, fill }: SpotlightProps) => {
  const glowColor = fill || "#5eead4";
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute z-[1] h-[110%] w-[120%] lg:w-[80%] opacity-90",
        className
      )}
      style={{
        background: `radial-gradient(ellipse 55% 45% at 50% 25%, ${glowColor}29 0%, ${glowColor}0d 45%, transparent 75%)`,
      }}
    />
  );
};
