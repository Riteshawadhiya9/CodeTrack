"use client";

import React, { useState, useMemo } from "react";
import {
  Table,
  ExternalLink,
  CheckCircle2,
  Clock,
  ArrowRight,
  Trash2,
  Edit2,
  Plus,
  RotateCcw,
  Circle,
  Filter,
} from "lucide-react";
import { Problem, Difficulty, ProblemStatus } from "../types";

interface RecentProblemsProps {
  problems: Problem[];
  onViewAll?: () => void;
  onOpenAddProblem?: () => void;
  onEditProblem?: (problem: Problem) => void;
  onDeleteProblem?: (id: string) => void;
  onToggleStatus?: (problem: Problem) => void;
  initialShowAll?: boolean;
  title?: string;
  tableMaxHeight?: string;
}

export default function RecentProblems({
  problems = [],
  onViewAll,
  onOpenAddProblem,
  onEditProblem,
  onDeleteProblem,
  onToggleStatus,
  initialShowAll = false,
  title = "Recent Problems",
  tableMaxHeight = "max-h-[220px]",
}: RecentProblemsProps) {
  const [showAll, setShowAll] = useState(initialShowAll);
  const [difficultyFilter, setDifficultyFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<string>("All");

  // Filter list based on selected filters
  const filteredList = useMemo(() => {
    return problems.filter((p) => {
      const matchDiff =
        difficultyFilter === "All" || p.difficulty === difficultyFilter;
      const matchStatus = statusFilter === "All" || p.status === statusFilter;
      return matchDiff && matchStatus;
    });
  }, [problems, difficultyFilter, statusFilter]);

  // If showAll is false, show first 5; if true, show all filtered
  const displayList = showAll ? filteredList : filteredList.slice(0, 5);

  const getDifficultyBadge = (difficulty: Difficulty) => {
    switch (difficulty) {
      case "Easy":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#162e22] text-[#4ade80] border border-[#235339]">
            Easy
          </span>
        );
      case "Medium":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#342410] text-[#f59e0b] border border-[#5c3e17]">
            Medium
          </span>
        );
      case "Hard":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#38161e] text-[#f43f5e] border border-[#632431]">
            Hard
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-zinc-800 text-zinc-300">
            {difficulty}
          </span>
        );
    }
  };

  const getStatusBadge = (status: ProblemStatus, problem: Problem) => {
    switch (status) {
      case "Solved":
        return (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleStatus?.(problem);
            }}
            title="Click to toggle status (Solved → Revision)"
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#142e20] text-[#4ade80] border border-[#235339] transition cursor-pointer hover:bg-[#1b3d2b] hover:border-[#30684a]"
          >
            <CheckCircle2 className="w-3 h-3 text-[#4ade80]" />
            <span>Solved</span>
          </button>
        );
      case "Attempted":
        return (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleStatus?.(problem);
            }}
            title="Click to toggle status (Attempted → Solved)"
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#29173b] text-[#c084fc] border border-[#48286a] transition cursor-pointer hover:bg-[#381f52] hover:border-[#5f338d]"
          >
            <Clock className="w-3 h-3 text-[#c084fc]" />
            <span>Attempted</span>
          </button>
        );
      case "Revision":
        return (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleStatus?.(problem);
            }}
            title="Click to toggle status (Revision → Not Started)"
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#162740] text-[#60a5fa] border border-[#234370] transition cursor-pointer hover:bg-[#1e3457] hover:border-[#325b96]"
          >
            <RotateCcw className="w-3 h-3 text-[#60a5fa]" />
            <span>Revision</span>
          </button>
        );
      default:
        return (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleStatus?.(problem);
            }}
            title="Click to toggle status (Not Started → Attempted)"
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#1a2337] text-zinc-400 border border-[#2b3957] transition cursor-pointer hover:bg-[#232f4a] hover:border-[#3b4e75] hover:text-zinc-200"
          >
            <Circle className="w-2.5 h-2.5 text-zinc-400" />
            <span>Not Started</span>
          </button>
        );
    }
  };

  const formatDate = (dateString?: string | null) => {
    if (!dateString) return "—";
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return "—";
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return "—";
    }
  };

  const getPlatformIcon = (platform: string) => {
    if (platform === "LeetCode") {
      return (
        <span className="w-4 h-4 rounded-full bg-[#ffa116]/20 border border-[#ffa116]/40 flex items-center justify-center text-[9px] font-bold text-[#ffa116]">
          LC
        </span>
      );
    }
    if (platform === "GeeksforGeeks") {
      return (
        <span className="w-4 h-4 rounded-full bg-[#2f8d46]/20 border border-[#2f8d46]/40 flex items-center justify-center text-[8px] font-bold text-[#34a853]">
          GG
        </span>
      );
    }
    return (
      <span className="w-4 h-4 rounded-full bg-zinc-800 flex items-center justify-center text-[9px] font-bold text-zinc-400">
        •
      </span>
    );
  };

  return (
    <div className="bg-[#111726] border border-[#1d263b] rounded-2xl p-5 flex flex-col hover:border-[#2b3957] transition-all shadow-sm">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="text-zinc-400">
            <Table className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-semibold text-white">{title}</h3>
          <span className="text-[11px] text-zinc-500 font-medium">
            ({problems.length} total)
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {problems.length > 5 && (
            <button
              onClick={() => setShowAll(!showAll)}
              className="text-xs px-2.5 py-1 rounded-lg bg-[#182338] border border-[#243350] text-[#b4f435] hover:bg-[#202d46] transition cursor-pointer font-medium"
            >
              {showAll ? "Show Top 5" : `View All (${problems.length})`}
            </button>
          )}

          {onOpenAddProblem && (
            <button
              onClick={onOpenAddProblem}
              className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-[#b4f435] text-black font-semibold hover:bg-[#a2dd2e] transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Add</span>
            </button>
          )}

          {onViewAll && !showAll && (
            <button
              onClick={onViewAll}
              className="flex items-center gap-1 text-xs font-medium text-purple-400 hover:text-purple-300 transition cursor-pointer"
            >
              <span>View Tab</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex items-center gap-2 mb-3 overflow-x-auto pb-1 text-xs">
        <div className="flex items-center gap-1 text-zinc-500 text-[11px] shrink-0">
          <Filter className="w-3 h-3" />
          <span>Filter:</span>
        </div>

        {/* Difficulty filter chips */}
        <div className="flex gap-1 shrink-0">
          {["All", "Easy", "Medium", "Hard"].map((d) => (
            <button
              key={d}
              onClick={() => setDifficultyFilter(d)}
              className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition cursor-pointer ${
                difficultyFilter === d
                  ? "bg-[#253350] text-white font-semibold"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <div className="w-px h-3 bg-[#1e293f] mx-1 shrink-0" />

        {/* Status filter chips */}
        <div className="flex gap-1 shrink-0">
          {["All", "Solved", "Attempted", "Not Started"].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition cursor-pointer ${
                statusFilter === s
                  ? "bg-[#253350] text-white font-semibold"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* 
        Scrollable Table Container:
        Bounded by tableMaxHeight with internal overflow-y-auto so the outer page DOES NOT scroll!
      */}
      <div
        className={`overflow-x-auto ${tableMaxHeight} overflow-y-auto pr-1 border border-[#1b253b]/50 rounded-xl`}
        style={{
          scrollbarWidth: "thin",
          scrollbarColor: "#2a3956 #0f1626",
        }}
      >
        <table className="w-full text-left border-collapse">
          <thead className="sticky top-0 bg-[#111726] shadow-sm z-10">
            <tr className="border-b border-[#1b253b] text-[11px] font-medium text-zinc-400">
              <th className="py-2.5 px-3 font-medium">Title</th>
              <th className="py-2.5 px-2 font-medium">Platform</th>
              <th className="py-2.5 px-2 font-medium">Difficulty</th>
              <th className="py-2.5 px-2 font-medium">Status</th>
              <th className="py-2.5 px-2 font-medium">Solved At</th>
              <th className="py-2.5 px-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#172033] text-xs">
            {displayList.map((problem) => (
              <tr
                key={problem._id}
                className="group hover:bg-[#141b2c] transition-colors"
              >
                {/* Title */}
                <td className="py-2.5 px-3">
                  <div className="flex items-center gap-2 font-medium text-zinc-200 group-hover:text-white">
                    {problem.problemLink ? (
                      <a
                        href={problem.problemLink}
                        target="_blank"
                        rel="noreferrer"
                        className="hover:underline flex items-center gap-1.5"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-zinc-500 group-hover:text-[#b4f435] shrink-0" />
                        <span className="truncate max-w-[210px]">
                          {problem.title}
                        </span>
                      </a>
                    ) : (
                      <span className="truncate max-w-[210px]">
                        {problem.title}
                      </span>
                    )}
                  </div>
                </td>

                {/* Platform */}
                <td className="py-2.5 px-2">
                  <div className="flex items-center gap-1.5 text-zinc-300">
                    {getPlatformIcon(problem.platform)}
                    <span className="text-[11px]">{problem.platform}</span>
                  </div>
                </td>

                {/* Difficulty */}
                <td className="py-2.5 px-2">
                  {getDifficultyBadge(problem.difficulty)}
                </td>

                {/* Status (Clickable to toggle runtime status!) */}
                <td className="py-2.5 px-2">
                  {getStatusBadge(problem.status, problem)}
                </td>

                {/* Solved At */}
                <td className="py-2.5 px-2 text-[11px] text-zinc-400">
                  {formatDate(
                    problem.solvedAt ||
                      (problem.status === "Solved" ? problem.updatedAt : null)
                  )}
                </td>

                {/* Actions */}
                <td className="py-2.5 px-3 text-right">
                  <div className="flex items-center justify-end gap-1.5 opacity-80 group-hover:opacity-100 transition">
                    {onEditProblem && (
                      <button
                        onClick={() => onEditProblem(problem)}
                        title="Edit problem"
                        className="p-1 rounded text-zinc-400 hover:text-white hover:bg-[#1f2c45] transition cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {onDeleteProblem && (
                      <button
                        onClick={() => onDeleteProblem(problem._id)}
                        title="Delete problem"
                        className="p-1 rounded text-zinc-500 hover:text-rose-400 hover:bg-rose-950/30 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}

            {displayList.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="py-10 text-center text-zinc-500 text-xs"
                >
                  {problems.length === 0
                    ? "No problems added yet. Click '+ Add' to start tracking!"
                    : "No problems match your selected filters."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
