"use client";

import React, { useMemo } from "react";
import { Target, Calendar, Play, CheckCircle } from "lucide-react";
import { Problem } from "../types";

interface TodaysFocusProps {
  problems?: Problem[];
  onStartPracticing?: (problem?: Problem) => void;
}

export default function TodaysFocus({
  problems = [],
  onStartPracticing,
}: TodaysFocusProps) {
  // Dynamically calculate focus metrics from live problems
  const { completed, total, goalText, nextProblem, allDone } = useMemo(() => {
    // 1. Focus on Medium problems first, matching screenshot
    const mediumProblems = problems.filter((p) => p.difficulty === "Medium");
    const unsolvedMedium = mediumProblems.filter((p) => p.status !== "Solved");
    const solvedMedium = mediumProblems.length - unsolvedMedium.length;

    if (mediumProblems.length > 0) {
      const isComplete = unsolvedMedium.length === 0;
      return {
        completed: solvedMedium,
        total: mediumProblems.length,
        goalText: isComplete
          ? "All Medium problems mastered! 🎉"
          : `Complete ${unsolvedMedium.length} more Medium level problem${
              unsolvedMedium.length > 1 ? "s" : ""
            }`,
        nextProblem: unsolvedMedium[0] || mediumProblems[0],
        allDone: isComplete,
      };
    }

    // 2. Fallback to general problems if no Medium problems exist
    const totalProblems = problems.length;
    const unsolvedGeneral = problems.filter((p) => p.status !== "Solved");
    const solvedGeneral = totalProblems - unsolvedGeneral.length;

    if (totalProblems > 0) {
      const isComplete = unsolvedGeneral.length === 0;
      return {
        completed: solvedGeneral,
        total: totalProblems,
        goalText: isComplete
          ? "All tracked problems solved! Outstanding! 🚀"
          : `Solve ${unsolvedGeneral.length} remaining problem${
              unsolvedGeneral.length > 1 ? "s" : ""
            }`,
        nextProblem: unsolvedGeneral[0] || problems[0],
        allDone: isComplete,
      };
    }

    // 3. If zero problems exist
    return {
      completed: 0,
      total: 5,
      goalText: "Add your first problems to start practicing",
      nextProblem: undefined,
      allDone: false,
    };
  }, [problems]);

  // SVG circular progress calculation
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const displayTotal = Math.max(1, total);
  const progressPercent = Math.min(
    100,
    Math.round((completed / displayTotal) * 100)
  );
  const strokeDashoffset =
    circumference - (progressPercent / 100) * circumference;

  const handleAction = () => {
    if (nextProblem?.problemLink) {
      window.open(nextProblem.problemLink, "_blank");
    }
    onStartPracticing?.(nextProblem);
  };

  return (
    <div className="bg-[#111726] border border-[#1d263b] rounded-2xl p-5 flex flex-col justify-between hover:border-[#2b3957] transition-all shadow-sm h-full">
      {/* Header */}
      <div className="flex items-center gap-2.5 mb-3">
        <div className="text-[#b4f435]">
          <Target className="w-4 h-4 stroke-[2.2]" />
        </div>
        <h3 className="text-sm font-semibold text-white">Today&apos;s Focus</h3>
      </div>

      {/* Main Focus Card */}
      <div className="bg-gradient-to-br from-[#171e33] via-[#151c2e] to-[#1c1833] border border-[#242f49] rounded-2xl p-4 flex items-center justify-between gap-3 shadow-inner my-auto">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-[#1b253b] border border-[#293856] text-zinc-300 shrink-0">
            {allDone ? (
              <CheckCircle className="w-4 h-4 text-[#b4f435]" />
            ) : (
              <Calendar className="w-4 h-4" />
            )}
          </div>
          <div>
            <p className="text-xs font-semibold text-white leading-snug">
              {goalText}
            </p>
            {nextProblem && !allDone && (
              <p className="text-[11px] text-zinc-400 mt-0.5 truncate max-w-[140px]">
                Next: {nextProblem.title}
              </p>
            )}
          </div>
        </div>

        {/* Circular Progress Gauge */}
        <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 68 68">
            {/* Background ring */}
            <circle
              cx="34"
              cy="34"
              r={radius}
              className="text-[#1a243a]"
              strokeWidth="5"
              stroke="currentColor"
              fill="transparent"
            />
            {/* Active lime ring */}
            <circle
              cx="34"
              cy="34"
              r={radius}
              className="text-[#b4f435] transition-all duration-700 ease-out"
              strokeWidth="5"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              stroke="currentColor"
              fill="transparent"
            />
          </svg>
          <div className="absolute text-xs font-bold text-white tracking-tight">
            {completed}/{total}
          </div>
        </div>
      </div>

      {/* CTA Button */}
      <button
        onClick={handleAction}
        className="w-full mt-3 py-3 px-4 rounded-xl bg-[#b4f435] hover:bg-[#a3e22b] text-black font-semibold text-xs tracking-wide flex items-center justify-center gap-2 transition duration-150 cursor-pointer shadow-lg shadow-[#b4f435]/15 hover:shadow-[#b4f435]/25 active:scale-[0.99]"
      >
        <Play className="w-3.5 h-3.5 fill-black" />
        <span>{allDone ? "Practice More" : "Start Practicing"}</span>
      </button>
    </div>
  );
}
