"use client";

import React from "react";
import {
  Code2,
  Home,
  BookOpen,
  Tag,
  BarChart3,
  RotateCcw,
  Zap,
  Settings,
  LogOut,
  LogIn,
  ChevronDown,
} from "lucide-react";
import { User } from "../types";

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  streakDays?: number;
  userName?: string;
  userRole?: string;
  currentUser?: User | null;
  onOpenSettings?: () => void;
  onOpenAuth?: () => void;
  onLogout?: () => void;
}

export default function Sidebar({
  currentTab,
  setCurrentTab,
  streakDays = 1,
  userName = "Ritesh Awadhiya",
  userRole = "Beginner",
  currentUser,
  onOpenSettings,
  onOpenAuth,
  onLogout,
}: SidebarProps) {
  const navItems = [
    { id: "overview", label: "Overview", icon: Home },
    { id: "problems", label: "Problems", icon: BookOpen },
    { id: "topics", label: "Topics", icon: Tag },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "revision", label: "Revision", icon: RotateCcw },
  ];

  const displayName = currentUser?.name || userName;
  const userInitials =
    displayName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "RA";

  return (
    <aside className="w-64 h-screen sticky top-0 bg-[#0d121f] border-r border-[#1a2337] flex flex-col justify-between p-5 select-none shrink-0 overflow-y-auto z-20">
      {/* Top Section */}
      <div className="flex flex-col gap-8">
        {/* Logo */}
        <div
          onClick={() => setCurrentTab("overview")}
          className="flex items-center gap-2.5 px-2 cursor-pointer group"
        >
          <div className="text-[#b4f435] group-hover:scale-105 transition-transform">
            <Code2 className="w-7 h-7 stroke-[2.5]" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">
            CodeTrack
          </span>
        </div>

        {/* Navigation */}
        <nav className="flex flex-col gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentTab(item.id)}
                className={`flex items-center gap-3.5 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 cursor-pointer text-left ${
                  isActive
                    ? "bg-[#b4f435] text-black font-semibold shadow-lg shadow-[#b4f435]/15"
                    : "text-zinc-400 hover:text-white hover:bg-[#141b2e]"
                }`}
              >
                <Icon
                  className={`w-5 h-5 ${
                    isActive ? "text-black" : "text-zinc-400"
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Section */}
      <div className="flex flex-col gap-5 pt-6">
        {/* Motivation Card */}
        <div className="bg-gradient-to-b from-[#141d30] to-[#0f1728] border border-[#1f2b45] rounded-2xl p-4 flex flex-col gap-3 relative overflow-hidden">
          <div className="flex items-start gap-2.5">
            <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
              <Zap className="w-4 h-4 fill-amber-400" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white">Keep going!</p>
              <p className="text-[11px] text-zinc-400">You&apos;re doing great.</p>
            </div>
          </div>

          {/* Mini Wave SVG */}
          <div className="h-9 w-full">
            <svg
              className="w-full h-full overflow-visible"
              viewBox="0 0 160 36"
              fill="none"
            >
              <path
                d="M 0 28 Q 20 34, 40 20 T 80 18 T 120 12 T 160 4"
                fill="none"
                stroke="#b4f435"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M 0 28 Q 20 34, 40 20 T 80 18 T 120 12 T 160 4 L 160 36 L 0 36 Z"
                fill="url(#streak-glow)"
                opacity="0.25"
              />
              <defs>
                <linearGradient id="streak-glow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#b4f435" />
                  <stop offset="100%" stopColor="#b4f435" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          <div className="bg-[#1b253b] border border-[#263553] text-[11px] font-medium text-zinc-200 py-1 px-2.5 rounded-full flex items-center justify-center gap-1.5 self-start">
            <span>{streakDays} {streakDays === 1 ? "day" : "days"} streak</span>
            <span>🔥</span>
          </div>
        </div>

        {/* User Profile or Sign In Card */}
        {currentUser ? (
          <div
            onClick={onOpenSettings}
            title="Click to open Settings"
            className="flex items-center justify-between p-2 rounded-xl hover:bg-[#141b2e] transition cursor-pointer group"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-amber-600 to-indigo-600 flex items-center justify-center text-white text-xs font-bold ring-2 ring-[#22304d] group-hover:ring-[#b4f435] transition overflow-hidden">
                {currentUser.profileImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={currentUser.profileImage}
                    alt={currentUser.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span>{userInitials}</span>
                )}
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-medium text-white leading-tight truncate max-w-[120px]">
                  {displayName}
                </span>
                <span className="text-[11px] text-zinc-400 leading-tight">
                  {userRole}
                </span>
              </div>
            </div>
            <ChevronDown className="w-4 h-4 text-zinc-500 group-hover:text-zinc-200 transition" />
          </div>
        ) : (
          <button
            onClick={onOpenAuth}
            className="w-full py-2.5 px-3 rounded-xl bg-[#141d30] hover:bg-[#1b2742] border border-[#23314f] text-xs font-semibold text-white flex items-center justify-center gap-2 transition cursor-pointer shadow-sm"
          >
            <LogIn className="w-4 h-4 text-[#b4f435]" />
            <span>Sign In / Register</span>
          </button>
        )}

        {/* Bottom utility links */}
        <div className="flex flex-col gap-1 border-t border-[#1a2337] pt-3">
          <button
            onClick={onOpenSettings}
            className="flex items-center gap-3 px-3 py-2 text-xs font-medium text-zinc-400 hover:text-white rounded-lg hover:bg-[#141b2e] transition text-left cursor-pointer"
          >
            <Settings className="w-4 h-4" />
            <span>Settings</span>
          </button>

          {currentUser ? (
            <button
              onClick={onLogout}
              className="flex items-center gap-3 px-3 py-2 text-xs font-medium text-zinc-400 hover:text-rose-400 rounded-lg hover:bg-rose-950/20 transition text-left cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out</span>
            </button>
          ) : (
            <button
              onClick={() => {
                if (confirm("Reset view to Overview?")) {
                  setCurrentTab("overview");
                }
              }}
              className="flex items-center gap-3 px-3 py-2 text-xs font-medium text-zinc-400 hover:text-white rounded-lg hover:bg-[#141b2e] transition text-left cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset View</span>
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
