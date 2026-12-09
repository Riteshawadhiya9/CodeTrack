"use client";

import React, { useState } from "react";
import { X } from "lucide-react";

interface AddTopicModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (topicData: { name: string; description?: string }) => Promise<void>;
}

export default function AddTopicModal({
  isOpen,
  onClose,
  onSubmit,
}: AddTopicModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Topic name is required");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await onSubmit({
        name: name.trim(),
        description: description.trim() || undefined,
      });
      setName("");
      setDescription("");
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create topic");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="bg-[#111726] border border-[#222f4b] rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
        <div className="flex items-center justify-between pb-4 border-b border-[#1c273e]">
          <h2 className="text-base font-bold text-white">Add New Topic</h2>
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

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4 text-xs">
          <div>
            <label className="block text-zinc-300 font-medium mb-1">
              Topic Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Dynamic Programming, Graphs"
              className="w-full bg-[#162033] border border-[#23314f] rounded-xl px-3 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-[#b4f435] transition"
            />
          </div>

          <div>
            <label className="block text-zinc-300 font-medium mb-1">
              Description (Optional)
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description or focus areas..."
              className="w-full bg-[#162033] border border-[#23314f] rounded-xl px-3 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-[#b4f435] transition resize-none"
            />
          </div>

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
              {loading ? "Creating..." : "Create Topic"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
