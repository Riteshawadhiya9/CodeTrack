"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Search,
  Bell,
  Plus,
  RefreshCw,
  CheckCircle2,
  Trash2,
  Edit3,
  Tag,
  Clock,
  X,
  Sparkles,
  LogIn,
} from "lucide-react";
import { AppNotification, User } from "../types";

interface HeaderProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onOpenAddProblem: () => void;
  onOpenAddTopic: () => void;
  onOpenSettings?: () => void;
  onOpenAuth?: () => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  notifications: AppNotification[];
  onMarkAllRead?: () => void;
  onClearNotifications?: () => void;
  currentUser?: User | null;
}

export default function Header({
  searchQuery,
  setSearchQuery,
  onOpenAddProblem,
  onOpenAddTopic,
  onOpenSettings,
  onOpenAuth,
  onRefresh,
  isRefreshing,
  notifications = [],
  onMarkAllRead,
  onClearNotifications,
  currentUser,
}: HeaderProps) {
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  // Close notifications on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node)
      ) {
        setIsNotificationsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getNotificationIcon = (type: AppNotification["type"]) => {
    switch (type) {
      case "create":
        return {
          icon: Plus,
          color: "text-[#b4f435] bg-[#b4f435]/10 border-[#b4f435]/30",
        };
      case "status":
        return {
          icon: CheckCircle2,
          color: "text-[#4ade80] bg-[#4ade80]/10 border-[#4ade80]/30",
        };
      case "update":
        return {
          icon: Edit3,
          color: "text-[#60a5fa] bg-[#60a5fa]/10 border-[#60a5fa]/30",
        };
      case "delete":
        return {
          icon: Trash2,
          color: "text-[#f43f5e] bg-[#f43f5e]/10 border-[#f43f5e]/30",
        };
      case "topic":
        return {
          icon: Tag,
          color: "text-[#c084fc] bg-[#c084fc]/10 border-[#c084fc]/30",
        };
      default:
        return {
          icon: Sparkles,
          color: "text-zinc-300 bg-zinc-800 border-zinc-700",
        };
    }
  };

  const userInitial = currentUser?.name
    ? currentUser.name.charAt(0).toUpperCase()
    : "R";

  return (
    <header className="h-16 px-6 lg:px-8 border-b border-[#1a2337] flex items-center justify-between bg-[#090d16]/80 backdrop-blur-md sticky top-0 z-40">
      {/* Search Input */}
      <div className="relative w-72 sm:w-80 md:w-96">
        <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search problems, topics, difficulty..."
          className="w-full bg-[#111726] border border-[#1f2b42] rounded-full py-2 pl-10 pr-12 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#b4f435] focus:ring-1 focus:ring-[#b4f435] transition"
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded text-[10px] font-mono text-zinc-400 bg-[#1b253b] border border-[#2a3754]">
          ⌘ K
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Sync/Refresh button */}
        {onRefresh && (
          <button
            onClick={onRefresh}
            title="Sync with database"
            disabled={isRefreshing}
            className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-[#141b2e] transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`w-4 h-4 ${isRefreshing ? "animate-spin text-[#b4f435]" : ""}`}
            />
          </button>
        )}

        {/* Quick Add buttons */}
        <button
          onClick={onOpenAddProblem}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-[#b4f435] hover:bg-[#a2dd2e] text-black text-xs font-semibold rounded-lg shadow-sm transition cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>Add Problem</span>
        </button>

        <button
          onClick={onOpenAddTopic}
          className="hidden md:flex items-center gap-1.5 px-3 py-1.5 bg-[#141d30] hover:bg-[#1a253e] text-zinc-300 border border-[#22304d] text-xs font-medium rounded-lg transition cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Topic</span>
        </button>

        {/* Interactive Notification Bell with Live CRUD updates */}
        <div className="relative" ref={popoverRef}>
          <button
            onClick={() => {
              setIsNotificationsOpen(!isNotificationsOpen);
              if (!isNotificationsOpen) {
                onMarkAllRead?.();
              }
            }}
            title="Activity Notifications"
            className={`relative p-2 rounded-xl transition cursor-pointer ${
              isNotificationsOpen
                ? "bg-[#1f2c45] text-white"
                : "text-zinc-400 hover:text-white hover:bg-[#141b2e]"
            }`}
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#b4f435] text-black text-[10px] font-bold flex items-center justify-center ring-2 ring-[#090d16] animate-pulse">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown Panel */}
          {isNotificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#111726] border border-[#222f4b] rounded-2xl shadow-2xl z-50 overflow-hidden animate-fadeIn">
              <div className="flex items-center justify-between px-4 py-3 border-b border-[#1c273e]">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-bold text-white">Activity Log</h3>
                  {notifications.length > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#1a2942] text-[#b4f435]">
                      {notifications.length}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {notifications.length > 0 && onClearNotifications && (
                    <button
                      onClick={onClearNotifications}
                      className="text-[10px] text-zinc-400 hover:text-rose-400 transition cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                  <button
                    onClick={() => setIsNotificationsOpen(false)}
                    className="p-1 text-zinc-400 hover:text-white rounded-lg transition cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Notification Items List */}
              <div className="max-h-80 overflow-y-auto divide-y divide-[#172033]">
                {notifications.length > 0 ? (
                  notifications.map((item) => {
                    const { icon: Icon, color } = getNotificationIcon(item.type);
                    return (
                      <div
                        key={item.id}
                        className={`p-3.5 flex items-start gap-3 transition ${
                          item.unread ? "bg-[#131b2e]/60" : "hover:bg-[#151d2e]"
                        }`}
                      >
                        <div
                          className={`p-2 rounded-xl border shrink-0 ${color}`}
                        >
                          <Icon className="w-3.5 h-3.5 stroke-[2.2]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <p className="text-xs font-semibold text-zinc-200 truncate">
                              {item.title}
                            </p>
                            <span className="text-[10px] text-zinc-500 font-mono flex items-center gap-1 shrink-0">
                              <Clock className="w-2.5 h-2.5" />
                              {item.timestamp}
                            </span>
                          </div>
                          <p className="text-[11px] text-zinc-400 mt-0.5 leading-snug">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="py-12 px-6 text-center flex flex-col items-center gap-2">
                    <div className="p-3 rounded-full bg-[#162033] text-zinc-500">
                      <Bell className="w-5 h-5 opacity-40" />
                    </div>
                    <p className="text-xs font-medium text-zinc-300">
                      No notifications yet
                    </p>
                    <p className="text-[11px] text-zinc-500 max-w-[220px]">
                      Perform actions like adding, editing, or solving problems to see real-time updates here.
                    </p>
                  </div>
                )}
              </div>

              {notifications.length > 0 && (
                <div className="p-2.5 bg-[#0e1424] border-t border-[#1c273e] text-center">
                  <button
                    onClick={() => {
                      onMarkAllRead?.();
                      setIsNotificationsOpen(false);
                    }}
                    className="text-[11px] text-zinc-400 hover:text-[#b4f435] transition font-medium cursor-pointer"
                  >
                    Mark all as read
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* User Profile Avatar / Sign In */}
        {currentUser ? (
          <button
            onClick={onOpenSettings}
            title={`${currentUser.name} (${currentUser.email})`}
            className="w-8 h-8 rounded-full bg-[#1b253b] border border-[#283754] flex items-center justify-center text-xs font-semibold text-zinc-200 hover:border-[#b4f435] transition cursor-pointer overflow-hidden"
          >
            {currentUser.profileImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={currentUser.profileImage}
                alt={currentUser.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <span>{userInitial}</span>
            )}
          </button>
        ) : (
          <button
            onClick={onOpenAuth}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1b253b] hover:bg-[#253350] border border-[#2c3d61] text-xs font-medium text-white rounded-xl transition cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5 text-[#b4f435]" />
            <span>Sign In</span>
          </button>
        )}
      </div>
    </header>
  );
}
