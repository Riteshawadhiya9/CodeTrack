"use client";

import React from "react";

interface HeroSectionProps {
  userName?: string;
  totalTracked?: number;
  totalSolved?: number;
}

export default function HeroSection({
  totalTracked,
  totalSolved,
}: HeroSectionProps) {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0e1424] via-[#11192e] to-[#0d1322] border border-[#1d273f] p-6 md:p-8 flex items-center justify-between">
      {/* Background Subtle Glow & Grid */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-[#b4f435]/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-60 h-60 rounded-full bg-purple-500/5 blur-3xl pointer-events-none" />

      {/* Left Content */}
      <div className="flex flex-col gap-1.5 z-10">
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white">
          Your coding <span className="text-[#b4f435]">journey</span>
        </h1>
        <p className="text-xs md:text-sm text-zinc-400 font-medium flex items-center gap-2">
          <span>Track. Practice. Improve.</span>
          {typeof totalTracked === "number" && (
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#172238] text-zinc-300 border border-[#23314f]">
              {totalSolved} of {totalTracked} solved
            </span>
          )}
        </p>
      </div>

      {/* Right Wireframe Globe & Quote */}
      <div className="relative hidden sm:flex items-center gap-6 z-10">
        {/* Wireframe Globe Graphic */}
        <div className="absolute -right-8 -top-12 w-48 h-48 opacity-25 pointer-events-none">
          <svg viewBox="0 0 160 160" className="w-full h-full stroke-zinc-400">
            {/* Latitude rings */}
            <circle cx="80" cy="80" r="70" fill="none" strokeWidth="1" />
            <ellipse cx="80" cy="80" rx="70" ry="25" fill="none" strokeWidth="1" />
            <ellipse cx="80" cy="80" rx="70" ry="50" fill="none" strokeWidth="1" />
            {/* Longitude lines */}
            <line x1="10" y1="80" x2="150" y2="80" strokeWidth="1" />
            <ellipse cx="80" cy="80" rx="25" ry="70" fill="none" strokeWidth="1" />
            <ellipse cx="80" cy="80" rx="50" ry="70" fill="none" strokeWidth="1" />
          </svg>
        </div>

        {/* Motivational Quote */}
        <div className="text-right border-r-2 border-[#b4f435]/40 pr-3 py-1">
          <p className="text-xs font-serif italic text-zinc-300">
            &ldquo;Dream it.
          </p>
          <p className="text-xs font-serif italic text-zinc-300">
            Code it. Achieve it.&rdquo;
          </p>
        </div>
      </div>
    </div>
  );
}
