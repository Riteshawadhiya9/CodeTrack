"use client";

import React, { useMemo } from "react";
import { CheckCircle2, Layers, Flame, Target } from "lucide-react";

interface StatCardsProps {
  solvedCount: number;
  totalCount: number;
  streakDays: number;
  weeklySolved: number;
  weeklyGoal?: number;
  sparklineData?: {
    solvedHistory: number[];
    totalHistory: number[];
    streakHistory: number[];
  };
}

// Helper to generate dynamic smooth SVG sparkline path
function generateSparkline(data: number[], width = 100, height = 36): string {
  if (!data || data.length === 0) {
    return `M 0 ${height - 6} L ${width} ${height - 6}`;
  }
  if (data.length === 1) {
    return `M 0 ${height / 2} L ${width} ${height / 2}`;
  }

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min === 0 ? 1 : max - min;
  const padding = 6;
  const usableHeight = height - padding * 2;

  const points = data.map((val, index) => {
    const x = (index / (data.length - 1)) * width;
    const y = height - padding - ((val - min) / range) * usableHeight;
    return { x: Math.round(x), y: Math.round(y) };
  });

  // Build path with simple bezier curves
  let path = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const cp1x = prev.x + (curr.x - prev.x) / 2;
    const cp1y = prev.y;
    const cp2x = prev.x + (curr.x - prev.x) / 2;
    const cp2y = curr.y;
    path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${curr.x} ${curr.y}`;
  }

  return path;
}

export default function StatCards({
  solvedCount,
  totalCount,
  streakDays,
  weeklySolved,
  weeklyGoal = 10,
  sparklineData,
}: StatCardsProps) {
  // Dynamically calculate completion rate
  const completionRate = useMemo(() => {
    if (totalCount === 0) return 0;
    return Math.round((solvedCount / totalCount) * 100);
  }, [solvedCount, totalCount]);

  // Dynamic sparkline curves
  const greenSparkline = useMemo(() => {
    const history = sparklineData?.solvedHistory || [
      Math.max(0, solvedCount - 4),
      Math.max(0, solvedCount - 3),
      Math.max(0, solvedCount - 2),
      Math.max(0, solvedCount - 1),
      solvedCount,
    ];
    return generateSparkline(history);
  }, [sparklineData, solvedCount]);

  const purpleSparkline = useMemo(() => {
    const history = sparklineData?.totalHistory || [
      Math.max(0, totalCount - 2),
      Math.max(0, totalCount - 2),
      Math.max(0, totalCount - 1),
      Math.max(0, totalCount - 1),
      totalCount,
    ];
    return generateSparkline(history);
  }, [sparklineData, totalCount]);

  const streakSparkline = useMemo(() => {
    const history = sparklineData?.streakHistory || [
      Math.max(0, streakDays - 3),
      Math.max(0, streakDays - 2),
      Math.max(0, streakDays - 1),
      Math.max(0, streakDays),
      streakDays,
    ];
    return generateSparkline(history);
  }, [sparklineData, streakDays]);

  const weeklyProgress = useMemo(() => {
    return Math.min(100, Math.round((weeklySolved / weeklyGoal) * 100));
  }, [weeklySolved, weeklyGoal]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Problems Solved */}
      <div className="bg-[#111726] border border-[#1d263b] rounded-2xl p-4 flex flex-col justify-between hover:border-[#2b3957] transition-all shadow-sm duration-200">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#162920] border border-[#234230] flex items-center justify-center text-[#b4f435]">
            <CheckCircle2 className="w-4 h-4 stroke-[2.2]" />
          </div>
          <span className="text-xs font-medium text-zinc-400">
            Problems Solved
          </span>
        </div>

        <div className="flex items-end justify-between mt-3">
          <div>
            <div className="text-2xl font-bold text-white tracking-tight">
              {solvedCount}
            </div>
            <div className="text-[11px] text-[#b4f435] font-medium flex items-center gap-1 mt-0.5">
              <span>{completionRate}% completed</span>
            </div>
          </div>

          {/* Dynamic Green Sparkline */}
          <div className="w-24 h-9">
            <svg viewBox="0 0 100 36" className="w-full h-full overflow-visible">
              <path
                d={greenSparkline}
                fill="none"
                stroke="#b4f435"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* 2. Total Tracked */}
      <div className="bg-[#111726] border border-[#1d263b] rounded-2xl p-4 flex flex-col justify-between hover:border-[#2b3957] transition-all shadow-sm duration-200">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#201736] border border-[#3b2767] flex items-center justify-center text-purple-400">
            <Layers className="w-4 h-4 stroke-[2]" />
          </div>
          <span className="text-xs font-medium text-zinc-400">Total Tracked</span>
        </div>

        <div className="flex items-end justify-between mt-3">
          <div>
            <div className="text-2xl font-bold text-white tracking-tight">
              {totalCount}
            </div>
            <div className="text-[11px] text-purple-400 font-medium flex items-center gap-1 mt-0.5">
              <span>
                {totalCount - solvedCount} in progress
              </span>
            </div>
          </div>

          {/* Dynamic Purple Sparkline */}
          <div className="w-24 h-9">
            <svg viewBox="0 0 100 36" className="w-full h-full overflow-visible">
              <path
                d={purpleSparkline}
                fill="none"
                stroke="#a855f7"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* 3. Current Streak */}
      <div className="bg-[#111726] border border-[#1d263b] rounded-2xl p-4 flex flex-col justify-between hover:border-[#2b3957] transition-all shadow-sm duration-200">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#1b261a] border border-[#2b4429] flex items-center justify-center text-[#bef264]">
            <Flame className="w-4 h-4 stroke-[2]" />
          </div>
          <span className="text-xs font-medium text-zinc-400">Current Streak</span>
        </div>

        <div className="flex items-end justify-between mt-3">
          <div>
            <div className="text-2xl font-bold text-white tracking-tight">
              {streakDays} {streakDays === 1 ? "Day" : "Days"}
            </div>
            <div className="text-[11px] text-[#bef264] font-medium flex items-center gap-1 mt-0.5">
              <span>{streakDays > 0 ? "🔥 Keep it going" : "Start today!"}</span>
            </div>
          </div>

          {/* Dynamic Streak Sparkline */}
          <div className="w-24 h-9">
            <svg viewBox="0 0 100 36" className="w-full h-full overflow-visible">
              <path
                d={streakSparkline}
                fill="none"
                stroke="#bef264"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* 4. Weekly Goal */}
      <div className="bg-[#111726] border border-[#1d263b] rounded-2xl p-4 flex flex-col justify-between hover:border-[#2b3957] transition-all shadow-sm duration-200">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#241a38] border border-[#442b6e] flex items-center justify-center text-purple-400">
            <Target className="w-4 h-4 stroke-[2]" />
          </div>
          <span className="text-xs font-medium text-zinc-400">Weekly Goal</span>
        </div>

        <div className="mt-3">
          <div className="flex items-baseline justify-between">
            <div className="text-2xl font-bold text-white tracking-tight">
              {weeklySolved} / {weeklyGoal}
            </div>
            <span className="text-[11px] text-zinc-400 font-medium">
              {weeklyProgress}%
            </span>
          </div>

          {/* Dynamic Progress bar */}
          <div className="w-full bg-[#1a2337] rounded-full h-1.5 mt-2.5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-purple-500 to-indigo-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${weeklyProgress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
