"use client";

import React, { useState, useEffect } from "react";
import { X, Check } from "lucide-react";
import { Problem, Topic, Difficulty, Platform, ProblemStatus } from "../types";

interface AddProblemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (problemData: Partial<Problem>) => Promise<void>;
  editingProblem?: Problem | null;
  availableTopics: Topic[];
}

export default function AddProblemModal({
  isOpen,
  onClose,
  onSubmit,
  editingProblem,
  availableTopics = [],
}: AddProblemModalProps) {
  const [title, setTitle] = useState("");
  const [platform, setPlatform] = useState<Platform>("LeetCode");
  const [problemNumber, setProblemNumber] = useState<string>("");
  const [problemLink, setProblemLink] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty>("Medium");
  const [status, setStatus] = useState<ProblemStatus>("Not Started");
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [timeComplexity, setTimeComplexity] = useState("");
  const [spaceComplexity, setSpaceComplexity] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editingProblem) {
      setTitle(editingProblem.title || "");
      setPlatform(editingProblem.platform || "LeetCode");
      setProblemNumber(
        editingProblem.problemNumber ? String(editingProblem.problemNumber) : ""
      );
      setProblemLink(editingProblem.problemLink || "");
      setDifficulty(editingProblem.difficulty || "Medium");
      setStatus(editingProblem.status || "Not Started");
      setNotes(editingProblem.notes || "");
      setTimeComplexity(editingProblem.timeComplexity || "");
      setSpaceComplexity(editingProblem.spaceComplexity || "");

      if (Array.isArray(editingProblem.topics)) {
        const ids = editingProblem.topics.map((t) =>
          typeof t === "string" ? t : t._id
        );
        setSelectedTopics(ids);
      } else {
        setSelectedTopics([]);
      }
    } else {
      setTitle("");
      setPlatform("LeetCode");
      setProblemNumber("");
      setProblemLink("");
      setDifficulty("Medium");
      setStatus("Not Started");
      setSelectedTopics([]);
      setNotes("");
      setTimeComplexity("");
      setSpaceComplexity("");
    }
    setError(null);
  }, [editingProblem, isOpen]);

  if (!isOpen) return null;

  const toggleTopic = (topicId: string) => {
    setSelectedTopics((prev) =>
      prev.includes(topicId)
        ? prev.filter((id) => id !== topicId)
        : [...prev, topicId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Problem title is required");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const payload: Partial<Problem> = {
        title: title.trim(),
        platform, 
        problemLink: problemLink.trim() || undefined,
        problemNumber: problemNumber ? Number(problemNumber) : undefined,
        difficulty,
        status,
        topics: selectedTopics,
        notes: notes.trim() || undefined,
        timeComplexity: timeComplexity.trim() || undefined,
        spaceComplexity: spaceComplexity.trim() || undefined,
      };

      await onSubmit(payload);
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto">
      <div className="bg-[#111726] border border-[#222f4b] rounded-2xl w-full max-w-lg p-6 shadow-2xl relative">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#1c273e]">
          <h2 className="text-base font-bold text-white">
            {editingProblem ? "Edit Problem" : "Add New Problem"}
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-[#1a243a] transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-lg bg-rose-950/40 border border-rose-800/60 text-xs text-rose-300">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4 text-xs">
          {/* Title */}
          <div>
            <label className="block text-zinc-300 font-medium mb-1">
              Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Two Sum"
              className="w-full bg-[#162033] border border-[#23314f] rounded-xl px-3 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-[#b4f435] transition"
            />
          </div>

          {/* Platform & Difficulty */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-zinc-300 font-medium mb-1">
                Platform
              </label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value as Platform)}
                className="w-full bg-[#162033] border border-[#23314f] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#b4f435] transition"
              >
                <option value="LeetCode">LeetCode</option>
                <option value="GeeksforGeeks">GeeksforGeeks</option>
                <option value="CodeStudio">CodeStudio</option>
                <option value="HackerRank">HackerRank</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-zinc-300 font-medium mb-1">
                Difficulty
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                className="w-full bg-[#162033] border border-[#23314f] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#b4f435] transition"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
          </div>

          {/* Status & Problem Number */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-zinc-300 font-medium mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ProblemStatus)}
                className="w-full bg-[#162033] border border-[#23314f] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#b4f435] transition"
              >
                <option value="Not Started">Not Started</option>
                <option value="Attempted">Attempted</option>
                <option value="Solved">Solved</option>
                <option value="Revision">Revision</option>
              </select>
            </div>

            <div>
              <label className="block text-zinc-300 font-medium mb-1">
                Problem Number (#)
              </label>
              <input
                type="number"
                value={problemNumber}
                onChange={(e) => setProblemNumber(e.target.value)}
                placeholder="e.g. 1"
                className="w-full bg-[#162033] border border-[#23314f] rounded-xl px-3 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-[#b4f435] transition"
              />
            </div>
          </div>

          {/* Problem Link */}
          <div>
            <label className="block text-zinc-300 font-medium mb-1">
              Problem URL
            </label>
            <input
              type="url"
              value={problemLink}
              onChange={(e) => setProblemLink(e.target.value)}
              placeholder="https://leetcode.com/problems/two-sum/"
              className="w-full bg-[#162033] border border-[#23314f] rounded-xl px-3 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-[#b4f435] transition"
            />
          </div>

          {/* Topics selection */}
          <div>
            <label className="block text-zinc-300 font-medium mb-1.5">
              Topics
            </label>
            {availableTopics.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-1.5 bg-[#162033] border border-[#23314f] rounded-xl">
                {availableTopics.map((topic) => {
                  const isSelected = selectedTopics.includes(topic._id);
                  return (
                    <button
                      type="button"
                      key={topic._id}
                      onClick={() => toggleTopic(topic._id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1 transition cursor-pointer ${
                        isSelected
                          ? "bg-[#b4f435] text-black font-semibold"
                          : "bg-[#1f2b45] text-zinc-300 hover:text-white"
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                      <span>{topic.name}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-[11px] text-zinc-500 italic bg-[#162033] border border-[#23314f] rounded-xl p-2.5">
                No topics created yet. Use the &quot;New Topic&quot; button in the header to add tags like Arrays, DP, etc.
              </p>
            )}
          </div>

          {/* Complexities */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-zinc-300 font-medium mb-1">
                Time Complexity
              </label>
              <input
                type="text"
                value={timeComplexity}
                onChange={(e) => setTimeComplexity(e.target.value)}
                placeholder="e.g. O(n)"
                className="w-full bg-[#162033] border border-[#23314f] rounded-xl px-3 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-[#b4f435] transition"
              />
            </div>
            <div>
              <label className="block text-zinc-300 font-medium mb-1">
                Space Complexity
              </label>
              <input
                type="text"
                value={spaceComplexity}
                onChange={(e) => setSpaceComplexity(e.target.value)}
                placeholder="e.g. O(1)"
                className="w-full bg-[#162033] border border-[#23314f] rounded-xl px-3 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-[#b4f435] transition"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-zinc-300 font-medium mb-1">Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Key concepts, edge cases, approaches..."
              className="w-full bg-[#162033] border border-[#23314f] rounded-xl px-3 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-[#b4f435] transition resize-none"
            />
          </div>

          {/* Footer Submit */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#1c273e]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-zinc-400 hover:text-white hover:bg-[#1a243a] transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-xl bg-[#b4f435] hover:bg-[#a2dd2e] text-black font-semibold shadow-md transition disabled:opacity-50 cursor-pointer"
            >
              {loading
                ? "Saving..."
                : editingProblem
                ? "Update Problem"
                : "Create Problem"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
