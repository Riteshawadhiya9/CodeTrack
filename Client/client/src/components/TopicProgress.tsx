"use client";

import React, { useMemo } from "react";
import { Code2, ArrowRight, Plus } from "lucide-react";
import { Topic, Problem } from "../types";

interface TopicProgressProps {
  topics?: Topic[];
  problems?: Problem[];
  onViewAll?: () => void;
  onOpenAddTopic?: () => void;
}

export default function TopicProgress({
  topics = [],
  problems = [],
  onViewAll,
  onOpenAddTopic,
}: TopicProgressProps) {
  // Dynamically calculate progress for each topic
  const topicStats = useMemo(() => {
    // If topics exist in DB, calculate for each topic
    if (topics.length > 0) {
      return topics.slice(0, 5).map((topic) => {
        const topicProblems = problems.filter((p) => {
          if (!Array.isArray(p.topics)) return false;
          return p.topics.some((t) =>
            typeof t === "string" ? t === topic._id : t._id === topic._id
          );
        });

        const total = topicProblems.length;
        const solved = topicProblems.filter((p) => p.status === "Solved").length;
        const percent = total > 0 ? Math.round((solved / total) * 100) : 0;

        return {
          id: topic._id,
          name: topic.name,
          total,
          solved,
          percent,
        };
      });
    }

    // Fallback: If no topics have been created yet, show dynamic breakdown by Difficulty!
    const difficulties = ["Easy", "Medium", "Hard"] as const;
    return difficulties.map((diff) => {
      const diffProblems = problems.filter((p) => p.difficulty === diff);
      const total = diffProblems.length;
      const solved = diffProblems.filter((p) => p.status === "Solved").length;
      const percent = total > 0 ? Math.round((solved / total) * 100) : 0;

      return {
        id: diff,
        name: `${diff} Problems`,
        total,
        solved,
        percent,
      };
    });
  }, [topics, problems]);

  return (
    <div className="bg-[#111726] border border-[#1d263b] rounded-2xl p-5 flex flex-col justify-between hover:border-[#2b3957] transition-all shadow-sm h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="text-[#b4f435]">
            <Code2 className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-semibold text-white">Topic Progress</h3>
        </div>

        <div className="flex items-center gap-2">
          {onOpenAddTopic && (
            <button
              onClick={onOpenAddTopic}
              className="p-1 rounded-lg text-zinc-400 hover:text-[#b4f435] hover:bg-[#1a253e] transition cursor-pointer"
              title="Add new topic"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            onClick={onViewAll}
            className="flex items-center gap-1 text-xs font-medium text-purple-400 hover:text-purple-300 transition cursor-pointer"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Progress Bars */}
      <div className="flex flex-col gap-3.5 my-auto">
        {topicStats.map((item) => (
          <div key={item.id} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-zinc-300 truncate max-w-[170px]">
                {item.name}
              </span>
              <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                <span className="text-zinc-500">
                  {item.solved}/{item.total}
                </span>
                <span className="font-semibold text-white">{item.percent}%</span>
              </div>
            </div>

            <div className="w-full bg-[#182133] rounded-full h-2.5 overflow-hidden p-0.5">
              <div
                className="bg-[#b4f435] h-full rounded-full transition-all duration-500 shadow-sm shadow-[#b4f435]/30"
                style={{ width: `${item.percent}%` }}
              />
            </div>
          </div>
        ))}

        {topicStats.length === 0 && (
          <div className="text-center py-6 text-zinc-500 text-xs">
            No topics yet. Click &apos;+&apos; to create your first topic!
          </div>
        )}
      </div>
    </div>
  );
}
