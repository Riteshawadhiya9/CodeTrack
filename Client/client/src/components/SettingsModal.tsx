"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  User,
  Target,
  Wifi,
  Sliders,
  Download,
} from "lucide-react";

interface CurrentUserInfo {
  name?: string;
  email?: string;
  profileImage?: string;
}

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  userName: string;
  setUserName: (name: string) => void;
  userRole: string;
  setUserRole: (role: string) => void;
  weeklyGoal: number;
  setWeeklyGoal: (goal: number) => void;
  autoSync: boolean;
  setAutoSync: (sync: boolean) => void;
  onExportData?: () => void;
  // ✅ NEW: pass the actual logged-in user so Settings always shows fresh data
  currentUser?: CurrentUserInfo | null;
}

export default function SettingsModal({
  isOpen,
  onClose,
  userName,
  setUserName,
  userRole,
  setUserRole,
  weeklyGoal,
  setWeeklyGoal,
  autoSync,
  setAutoSync,
  onExportData,
  currentUser,
}: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState<"profile" | "goals" | "system">("profile");
  const [tempName, setTempName] = useState("");
  const [tempRole, setTempRole] = useState(userRole);
  const [tempGoal, setTempGoal] = useState(weeklyGoal);
  const [tempAutoSync, setTempAutoSync] = useState(autoSync);
  const [savedMessage, setSavedMessage] = useState(false);

  // ✅ KEY FIX: Every time the modal opens (or the logged-in user changes),
  //    re-sync the temp fields so old user's data never bleeds through.
  useEffect(() => {
    if (isOpen) {
      const nameToShow = currentUser?.name || userName;
      setTempName(nameToShow);
      setTempRole(userRole);
      setTempGoal(weeklyGoal);
      setTempAutoSync(autoSync);
      setSavedMessage(false);
    }
  }, [isOpen, currentUser, userName, userRole, weeklyGoal, autoSync]);

  if (!isOpen) return null;

  const initials =
    tempName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "??";

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = tempName.trim() || userName;
    setUserName(finalName);
    setUserRole(tempRole);
    setWeeklyGoal(Number(tempGoal) || 10);
    setAutoSync(tempAutoSync);

    try {
      localStorage.setItem(
        "codetrack_settings",
        JSON.stringify({
          name: finalName,
          role: tempRole,
          weeklyGoal: Number(tempGoal) || 10,
          autoSync: tempAutoSync,
        })
      );
    } catch {
      // ignore
    }

    setSavedMessage(true);
    setTimeout(() => {
      setSavedMessage(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto animate-fadeIn">
      <div className="bg-[#111726] border border-[#222f4b] rounded-2xl w-full max-w-lg p-6 shadow-2xl relative my-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#1c273e]">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-[#182338] text-[#b4f435]">
              <Sliders className="w-4 h-4" />
            </div>
            <h2 className="text-base font-bold text-white">Settings</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-[#1a243a] transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-[#1c273e] pt-3 pb-2 text-xs font-medium">
          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition cursor-pointer ${
              activeTab === "profile"
                ? "bg-[#1f2d47] text-white font-semibold"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Profile</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("goals")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition cursor-pointer ${
              activeTab === "goals"
                ? "bg-[#1f2d47] text-white font-semibold"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Target className="w-3.5 h-3.5" />
            <span>Goals &amp; Practice</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("system")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition cursor-pointer ${
              activeTab === "system"
                ? "bg-[#1f2d47] text-white font-semibold"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Wifi className="w-3.5 h-3.5" />
            <span>Backend &amp; Sync</span>
          </button>
        </div>

        {/* Tab Contents */}
        <form onSubmit={handleSave} className="mt-4 flex flex-col gap-4 text-xs">
          {activeTab === "profile" && (
            <div className="flex flex-col gap-4">
              {/* Logged-in user badge */}
              {currentUser?.email && (
                <div className="px-3 py-2 rounded-xl bg-[#162033] border border-[#2a3a5a] text-[11px] text-zinc-400 flex items-center gap-2">
                  <span className="text-[#b4f435]">●</span>
                  Logged in as <span className="text-white font-medium">{currentUser.email}</span>
                </div>
              )}

              <div>
                <label className="block text-zinc-300 font-medium mb-1">
                  Your Full Name
                </label>
                <input
                  type="text"
                  required
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  placeholder="e.g. Ritesh Awadhiya"
                  className="w-full bg-[#162033] border border-[#23314f] rounded-xl px-3 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-[#b4f435] transition"
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-medium mb-1">
                  Experience Level
                </label>
                <select
                  value={tempRole}
                  onChange={(e) => setTempRole(e.target.value)}
                  className="w-full bg-[#162033] border border-[#23314f] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#b4f435] transition cursor-pointer"
                >
                  <option value="Beginner">Beginner (Starting DSA)</option>
                  <option value="Intermediate">Intermediate (Grinding LeetCode Medium)</option>
                  <option value="Advanced">Advanced (Interview Ready &amp; Hard Problems)</option>
                </select>
              </div>

              {/* Live preview card */}
              <div className="p-3 rounded-xl bg-[#141d30] border border-[#202d47] flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-600 to-indigo-600 flex items-center justify-center text-white text-sm font-bold ring-2 ring-[#22304d] overflow-hidden shrink-0">
                  {currentUser?.profileImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={currentUser.profileImage}
                      alt={tempName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>{initials}</span>
                  )}
                </div>
                <div>
                  <div className="font-semibold text-white">{tempName || "Your Name"}</div>
                  <div className="text-[11px] text-zinc-400">{tempRole}</div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "goals" && (
            <div className="flex flex-col gap-4">
              <div>
                <label className="block text-zinc-300 font-medium mb-1">
                  Weekly Solved Goal (Target)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={tempGoal}
                    onChange={(e) => setTempGoal(Number(e.target.value))}
                    className="w-32 bg-[#162033] border border-[#23314f] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#b4f435] transition"
                  />
                  <span className="text-zinc-400">problems / week</span>
                </div>
                <p className="text-[11px] text-zinc-500 mt-1">
                  This dynamically powers the &quot;Weekly Goal&quot; progress bar on your dashboard.
                </p>
              </div>

              <div>
                <label className="block text-zinc-300 font-medium mb-1.5">
                  Quick Presets
                </label>
                <div className="flex gap-2">
                  {[5, 10, 15, 20].map((preset) => (
                    <button
                      type="button"
                      key={preset}
                      onClick={() => setTempGoal(preset)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                        tempGoal === preset
                          ? "bg-[#b4f435] text-black"
                          : "bg-[#182338] text-zinc-300 hover:text-white"
                      }`}
                    >
                      {preset} problems
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "system" && (
            <div className="flex flex-col gap-4">
              <div className="p-3 rounded-xl bg-[#141d30] border border-[#202d47] flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">Backend Status</span>
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#162e22] text-[#4ade80] border border-[#235339]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80] animate-pulse" />
                    Online
                  </span>
                </div>
                <div className="text-[11px] text-zinc-400 font-mono">
                  Endpoint: https://codetrack-vj9q.onrender.com/api
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-[#141d30] border border-[#202d47]">
                <div>
                  <div className="font-semibold text-white">Auto-Sync in Runtime</div>
                  <div className="text-[11px] text-zinc-400">
                    Silently refreshes stats every 5 seconds
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={tempAutoSync}
                  onChange={(e) => setTempAutoSync(e.target.checked)}
                  className="w-4 h-4 accent-[#b4f435] rounded cursor-pointer"
                />
              </div>

              {onExportData && (
                <button
                  type="button"
                  onClick={onExportData}
                  className="flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[#182338] hover:bg-[#202f4a] text-zinc-200 transition cursor-pointer font-medium"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Problems Data as JSON</span>
                </button>
              )}
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-[#1c273e] mt-2">
            <span className="text-[11px] text-[#b4f435] font-medium">
              {savedMessage && "✓ Settings saved successfully!"}
            </span>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-zinc-400 hover:text-white hover:bg-[#1a243a] transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#b4f435] hover:bg-[#a2dd2e] text-black font-semibold shadow-md transition cursor-pointer"
              >
                Save Settings
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
