"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import HeroSection from "../components/HeroSection";
import StatCards from "../components/StatCards";
import ProgressChart from "../components/ProgressChart";
import TopicProgress from "../components/TopicProgress";
import RecentProblems from "../components/RecentProblems";
import TodaysFocus from "../components/TodaysFocus";
import AddProblemModal from "../components/AddProblemModal";
import AddTopicModal from "../components/AddTopicModal";
import SettingsModal from "../components/SettingsModal";
import AuthModal from "../components/AuthModal";
import {
  getProblems,
  getTopics,
  getUsers,
  createProblem,
  updateProblem,
  deleteProblem,
  createTopic,
  getCurrentUser,
} from "../lib/api";
import { Problem, Topic, User, ProblemStatus, AppNotification } from "../types";
import { Plus, Tag, CheckCircle2 } from "lucide-react";

export default function Home() {
  const [currentTab, setCurrentTab] = useState("overview");
  const [searchQuery, setSearchQuery] = useState("");

  const [problems, setProblems] = useState<Problem[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [backendConnected, setBackendConnected] = useState(false);

  // Modals state
  const [isProblemModalOpen, setIsProblemModalOpen] = useState(false);
  const [isTopicModalOpen, setIsTopicModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [editingProblem, setEditingProblem] = useState<Problem | null>(null);

  // User & Goals Customizable State
  const [userName, setUserName] = useState("Ritesh Awadhiya");
  const [userRole, setUserRole] = useState("Beginner");
  const [weeklyGoal, setWeeklyGoal] = useState(10);
  const [autoSync, setAutoSync] = useState(true);
  const [isMounted, setIsMounted] = useState(false);

  // Live Notifications State
  const [notifications, setNotifications] = useState<AppNotification[]>([
    {
      id: "init-1",
      type: "status",
      title: "CodeTrack Connected",
      description: "Live synchronization active with MongoDB backend on port 8000.",
      timestamp: "Live",
      unread: true,
    },
  ]);

  // Floating Toast State
  const [toastMessage, setToastMessage] = useState<{
    type: AppNotification["type"];
    title: string;
    description: string;
  } | null>(null);

  const addNotification = useCallback(
    (type: AppNotification["type"], title: string, description: string) => {
      const nowStr = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
      const newNotif: AppNotification = {
        id: Date.now().toString(),
        type,
        title,
        description,
        timestamp: nowStr,
        unread: true,
      };

      setNotifications((prev) => [newNotif, ...prev.slice(0, 24)]);
      setToastMessage({ type, title, description });
    },
    []
  );

  // Auto-clear floating toast after 3.5s
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 3500);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  // Load preferences and user session on mount
  useEffect(() => {
    setIsMounted(true);
    try {
      const savedToken = localStorage.getItem("codetrack_token");
      const savedUser = localStorage.getItem("codetrack_user");

      if (savedUser && savedToken) {
        // Restore logged-in user
        const u = JSON.parse(savedUser);
        setCurrentUser(u);
        setUserName(u.name);

        // Also validate token against backend
        getCurrentUser(savedToken).then((u) => {
          if (u) {
            setCurrentUser(u);
            setUserName(u.name);
            // Persist refreshed user data
            localStorage.setItem("codetrack_user", JSON.stringify(u));
          } else {
            // Token expired/invalid – clear session and show auth modal
            localStorage.removeItem("codetrack_token");
            localStorage.removeItem("codetrack_user");
            localStorage.removeItem("codetrack_settings");
            setCurrentUser(null);
            setUserName("Guest");
            setIsAuthModalOpen(true);
          }
        });

        // Load settings that belong to this user
        const savedSettings = localStorage.getItem("codetrack_settings");
        if (savedSettings) {
          const parsed = JSON.parse(savedSettings);
          if (parsed.name) setUserName(parsed.name);
          if (parsed.role) setUserRole(parsed.role);
          if (parsed.weeklyGoal) setWeeklyGoal(Number(parsed.weeklyGoal));
          if (typeof parsed.autoSync === "boolean") setAutoSync(parsed.autoSync);
        }
      } else {
        // No session – show auth modal
        setIsAuthModalOpen(true);
      }
    } catch {
      // Ignore localStorage errors
      setIsAuthModalOpen(true);
    }
  }, []);

  // Load initial and fresh data from backend
  const loadData = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setLoading(true);
      else setIsRefreshing(true);

      const [problemsRes, topicsRes, usersRes] = await Promise.all([
        getProblems(),
        getTopics(),
        getUsers(),
      ]);

      setProblems(problemsRes);
      setTopics(topicsRes);
      setUsers(usersRes);
      setBackendConnected(true);
    } catch (err) {
      console.warn("Backend sync error:", err);
      setBackendConnected(false);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  // Initial load + live polling every 5 seconds for runtime changes
  useEffect(() => {
    loadData();

    if (!autoSync) return;

    const interval = setInterval(() => {
      loadData(true);
    }, 5000);

    return () => clearInterval(interval);
  }, [loadData, autoSync]);

  // Filter problems by search query
  const filteredProblems = useMemo(() => {
    if (!searchQuery.trim()) return problems;
    const q = searchQuery.toLowerCase();
    return problems.filter((p) => {
      const matchTitle = p.title.toLowerCase().includes(q);
      const matchPlatform = p.platform.toLowerCase().includes(q);
      const matchDifficulty = p.difficulty.toLowerCase().includes(q);
      const matchStatus = p.status.toLowerCase().includes(q);
      return matchTitle || matchPlatform || matchDifficulty || matchStatus;
    });
  }, [problems, searchQuery]);

  // ============================================
  // 100% LIVE DYNAMIC METRIC CALCULATIONS
  // ============================================

  // 1. Total Problems Tracked
  const totalCount = useMemo(() => {
    return problems.length;
  }, [problems]);

  // 2. Solved Problems Count
  const solvedCount = useMemo(() => {
    return problems.filter((p) => p.status === "Solved").length;
  }, [problems]);

  // 3. Dynamic Streak Calculation
  const streakDays = useMemo(() => {
    if (!isMounted) return 1;

    const solvedDates = problems
      .filter((p) => p.status === "Solved" && (p.solvedAt || p.updatedAt))
      .map((p) => {
        const d = new Date(p.solvedAt || p.updatedAt);
        return isNaN(d.getTime()) ? null : d.toISOString().split("T")[0];
      })
      .filter(Boolean) as string[];

    const uniqueDates = Array.from(new Set(solvedDates)).sort().reverse();
    if (uniqueDates.length === 0) return 0;

    const todayStr = new Date().toISOString().split("T")[0];
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split("T")[0];

    const hasRecentSolve =
      uniqueDates[0] === todayStr || uniqueDates[0] === yesterdayStr;

    if (!hasRecentSolve) {
      return 1;
    }

    let streak = 1;
    for (let i = 0; i < uniqueDates.length - 1; i++) {
      const d1 = new Date(uniqueDates[i]);
      const d2 = new Date(uniqueDates[i + 1]);
      const diffDays = Math.round(
        (d1.getTime() - d2.getTime()) / (1000 * 60 * 60 * 24)
      );
      if (diffDays === 1) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  }, [problems, isMounted]);

  // 4. Weekly Solved Count
  const weeklySolved = useMemo(() => {
    if (!isMounted) return 0;

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    return problems.filter((p) => {
      if (p.status !== "Solved") return false;
      const rawDate = p.solvedAt || p.updatedAt;
      if (!rawDate) return false;
      const d = new Date(rawDate);
      return !isNaN(d.getTime()) && d >= sevenDaysAgo;
    }).length;
  }, [problems, isMounted]);

  // ============================================
  // CRUD & AUTH HANDLERS
  // ============================================

  const handleAuthSuccess = (user: User, token: string) => {
    // AuthModal's commitSession already persisted token+user+settings
    // Just sync React state here
    setCurrentUser(user);
    setUserName(user.name);
    // Reload settings for this user from localStorage
    try {
      const savedSettings = localStorage.getItem("codetrack_settings");
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        if (parsed.role) setUserRole(parsed.role);
        if (parsed.weeklyGoal) setWeeklyGoal(Number(parsed.weeklyGoal));
        if (typeof parsed.autoSync === "boolean") setAutoSync(parsed.autoSync);
      }
    } catch { /* ignore */ }
    // Clean slate & reload user-specific problems from backend
    setProblems([]);
    loadData(false);
    addNotification("status", `Welcome, ${user.name}!`, "Signed in successfully");
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setUserName("Guest");
    setUserRole("Beginner");
    setWeeklyGoal(10);
    setProblems([]);
    try {
      localStorage.removeItem("codetrack_token");
      localStorage.removeItem("codetrack_user");
      localStorage.removeItem("codetrack_settings");
    } catch { /* ignore */ }
    setIsAuthModalOpen(true);
    addNotification("status", "Logged Out", "Session cleared. Please sign in again.");
  };

  const handleSaveProblem = async (problemData: Partial<Problem>) => {
    if (editingProblem) {
      const updated = await updateProblem(editingProblem._id, problemData);
      setProblems((prev) =>
        prev.map((p) => (p._id === updated._id ? updated : p))
      );
      addNotification(
        "update",
        "Problem Updated",
        `Updated "${updated.title}" (${updated.difficulty} • ${updated.platform})`
      );
    } else {
      const created = await createProblem(problemData);
      setProblems((prev) => [created, ...prev]);
      addNotification(
        "create",
        "Problem Added",
        `Added "${created.title}" to ${created.platform}`
      );
    }
  };

  const handleDeleteProblem = async (id: string) => {
    const target = problems.find((p) => p._id === id);
    const title = target?.title || "Problem";

    if (!confirm(`Are you sure you want to delete "${title}"?`)) return;
    try {
      await deleteProblem(id);
      setProblems((prev) => prev.filter((p) => p._id !== id));
      addNotification(
        "delete",
        "Problem Deleted",
        `Deleted "${title}" from your catalog`
      );
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete problem");
    }
  };

  const handleToggleStatus = async (problem: Problem) => {
    const nextStatus: Record<ProblemStatus, ProblemStatus> = {
      "Not Started": "Attempted",
      Attempted: "Solved",
      Solved: "Revision",
      Revision: "Not Started",
    };
    const targetStatus = nextStatus[problem.status] || "Solved";

    // Optimistic UI update
    setProblems((prev) =>
      prev.map((p) =>
        p._id === problem._id
          ? {
              ...p,
              status: targetStatus,
              solvedAt: targetStatus === "Solved" ? new Date().toISOString() : null,
            }
          : p
      )
    );

    addNotification(
      "status",
      "Status Changed",
      `"${problem.title}" is now marked as ${targetStatus}`
    );

    try {
      const updated = await updateProblem(problem._id, {
        status: targetStatus,
      });
      setProblems((prev) =>
        prev.map((p) => (p._id === updated._id ? updated : p))
      );
    } catch (err) {
      console.error("Failed to toggle status:", err);
      loadData(true);
    }
  };

  const handleCreateTopic = async (topicData: {
    name: string;
    description?: string;
  }) => {
    const created = await createTopic(topicData);
    setTopics((prev) => [...prev, created]);
    addNotification(
      "topic",
      "Topic Created",
      `Created new topic "${created.name}"`
    );
  };

  const handleExportData = () => {
    const dataStr =
      "data:text/json;charset=utf-8," +
      encodeURIComponent(JSON.stringify(problems, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "codetrack-problems.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="flex min-h-screen bg-[#090d16] text-white">
      {/* Fixed Left Sidebar */}
      <Sidebar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        streakDays={streakDays}
        userName={userName}
        userRole={userRole}
        currentUser={currentUser}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top Header */}
        <Header
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onOpenAddProblem={() => {
            setEditingProblem(null);
            setIsProblemModalOpen(true);
          }}
          onOpenAddTopic={() => setIsTopicModalOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenAuth={() => setIsAuthModalOpen(true)}
          currentUser={currentUser}
          onRefresh={() => loadData(false)}
          isRefreshing={isRefreshing || loading}
          notifications={notifications}
          onMarkAllRead={() => {
            setNotifications((prev) =>
              prev.map((n) => ({ ...n, unread: false }))
            );
          }}
          onClearNotifications={() => setNotifications([])}
        />

        {/* Dynamic Page Views */}
        <main className="flex-1 p-6 lg:p-8 flex flex-col gap-6 max-w-7xl w-full mx-auto">
          {/* Live Backend Connection Indicator */}
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full ${
                  backendConnected
                    ? "bg-[#b4f435] ring-2 ring-[#b4f435]/30 animate-pulse"
                    : "bg-amber-400"
                }`}
              />
              <span>
                {backendConnected
                  ? "Connected to Backend API (codetrack-vj9q.onrender.com) • Live Sync Active"
                  : "Connecting to Backend API..."}
              </span>
            </div>

            <div className="flex items-center gap-3 text-zinc-500">
              {currentUser ? (
                <span className="text-[#b4f435]">Logged in as {currentUser.name}</span>
              ) : (
                <button
                  onClick={() => setIsAuthModalOpen(true)}
                  className="hover:text-white transition underline cursor-pointer"
                >
                  Sign in to save account
                </button>
              )}
              <span>•</span>
              <span>{problems.length} problems loaded</span>
              {loading && <span>Syncing...</span>}
            </div>
          </div>

          {currentTab === "overview" && (
            <>
              {/* 1. Hero Section */}
              <HeroSection
                userName={userName}
                totalTracked={totalCount}
                totalSolved={solvedCount}
              />

              {/* 2. Stat Cards (4 across, completely dynamic) */}
              <StatCards
                solvedCount={solvedCount}
                totalCount={totalCount}
                streakDays={streakDays}
                weeklySolved={weeklySolved}
                weeklyGoal={weeklyGoal}
              />

              {/* 3. Middle Row: Dynamic Progress Chart + Topic Progress */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <ProgressChart problems={problems} />
                </div>
                <div className="lg:col-span-1">
                  <TopicProgress
                    topics={topics}
                    problems={problems}
                    onViewAll={() => setCurrentTab("topics")}
                    onOpenAddTopic={() => setIsTopicModalOpen(true)}
                  />
                </div>
              </div>

              {/* 4. Bottom Row: Recent Problems + Today's Focus */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                <div className="lg:col-span-2">
                  <RecentProblems
                    problems={filteredProblems}
                    onViewAll={() => setCurrentTab("problems")}
                    onOpenAddProblem={() => {
                      setEditingProblem(null);
                      setIsProblemModalOpen(true);
                    }}
                    onEditProblem={(prob) => {
                      setEditingProblem(prob);
                      setIsProblemModalOpen(true);
                    }}
                    onDeleteProblem={handleDeleteProblem}
                    onToggleStatus={handleToggleStatus}
                    initialShowAll={true}
                    tableMaxHeight="max-h-[230px]"
                    title="Recent Problems"
                  />
                </div>
                <div className="lg:col-span-1">
                  <TodaysFocus
                    problems={problems}
                    onStartPracticing={(problem) => {
                      if (problem) {
                        setEditingProblem(problem);
                        setIsProblemModalOpen(true);
                      } else {
                        setEditingProblem(null);
                        setIsProblemModalOpen(true);
                      }
                    }}
                  />
                </div>
              </div>
            </>
          )}

          {/* Problems Tab (Shows ALL questions with filters & internal scrolling!) */}
          {currentTab === "problems" && (
            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-white">All Problems</h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    Manage, edit, and track your complete problem catalog ({problems.length} total questions)
                  </p>
                </div>
                <button
                  onClick={() => {
                    setEditingProblem(null);
                    setIsProblemModalOpen(true);
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-[#b4f435] hover:bg-[#a2dd2e] text-black text-xs font-semibold rounded-xl shadow-md transition cursor-pointer"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>Add Problem</span>
                </button>
              </div>

              <RecentProblems
                problems={filteredProblems}
                onOpenAddProblem={() => {
                  setEditingProblem(null);
                  setIsProblemModalOpen(true);
                }}
                onEditProblem={(prob) => {
                  setEditingProblem(prob);
                  setIsProblemModalOpen(true);
                }}
                onDeleteProblem={handleDeleteProblem}
                onToggleStatus={handleToggleStatus}
                initialShowAll={true}
                tableMaxHeight="max-h-[540px]"
                title="All Problems Catalog"
              />
            </div>
          )}

          {/* Topics Tab */}
          {currentTab === "topics" && (
            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-white">Topics</h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    DSA categories and tag collections
                  </p>
                </div>
                <button
                  onClick={() => setIsTopicModalOpen(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-[#b4f435] hover:bg-[#a2dd2e] text-black text-xs font-semibold rounded-xl shadow-md transition cursor-pointer"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>New Topic</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {topics.length > 0 ? (
                  topics.map((t) => {
                    const topicProblems = problems.filter((p) =>
                      Array.isArray(p.topics)
                        ? p.topics.some((top) =>
                            typeof top === "string" ? top === t._id : top._id === t._id
                          )
                        : false
                    );
                    const solved = topicProblems.filter(
                      (p) => p.status === "Solved"
                    ).length;

                    return (
                      <div
                        key={t._id}
                        className="p-5 rounded-2xl bg-[#111726] border border-[#1d263b] flex flex-col justify-between hover:border-[#2b3957] transition"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-[#162033] border border-[#23314f] flex items-center justify-center text-[#b4f435]">
                            <Tag className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="text-sm font-semibold text-white">
                              {t.name}
                            </h4>
                            <span className="text-[11px] text-zinc-400">
                              {solved} / {topicProblems.length} solved
                            </span>
                          </div>
                        </div>
                        {t.description && (
                          <p className="text-xs text-zinc-400 mt-3">
                            {t.description}
                          </p>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div className="col-span-full py-12 text-center text-zinc-500 text-sm">
                    No topics found in the backend yet. Click &quot;New Topic&quot; to create one!
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Analytics Tab */}
          {currentTab === "analytics" && (
            <div className="flex flex-col gap-6">
              <h2 className="text-2xl font-bold text-white">Analytics</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ProgressChart problems={problems} />
                <TopicProgress
                  topics={topics}
                  problems={problems}
                  onViewAll={() => setCurrentTab("topics")}
                  onOpenAddTopic={() => setIsTopicModalOpen(true)}
                />
              </div>
            </div>
          )}

          {/* Revision Tab */}
          {currentTab === "revision" && (
            <div className="flex flex-col gap-6">
              <h2 className="text-2xl font-bold text-white">Revision List</h2>
              <p className="text-xs text-zinc-400">
                Problems marked for spaced repetition and interview review.
              </p>
              <RecentProblems
                problems={problems.filter((p) => p.status === "Revision")}
                onOpenAddProblem={() => {
                  setEditingProblem(null);
                  setIsProblemModalOpen(true);
                }}
                onEditProblem={(prob) => {
                  setEditingProblem(prob);
                  setIsProblemModalOpen(true);
                }}
                onDeleteProblem={handleDeleteProblem}
                onToggleStatus={handleToggleStatus}
                initialShowAll={true}
                tableMaxHeight="max-h-[500px]"
                title="Revision Problems"
              />
            </div>
          )}
        </main>
      </div>

      {/* Floating Toast Alert for Live CRUD Operations */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#111726]/95 border border-[#263756] text-white shadow-2xl backdrop-blur-md animate-slideUp">
          <div className="p-1.5 rounded-xl bg-[#b4f435]/15 text-[#b4f435] shrink-0">
            <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
          </div>
          <div className="flex-1 pr-2">
            <div className="text-xs font-semibold text-white">
              {toastMessage.title}
            </div>
            <div className="text-[11px] text-zinc-400">
              {toastMessage.description}
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <AddProblemModal
        isOpen={isProblemModalOpen}
        onClose={() => setIsProblemModalOpen(false)}
        onSubmit={handleSaveProblem}
        editingProblem={editingProblem}
        availableTopics={topics}
      />

      <AddTopicModal
        isOpen={isTopicModalOpen}
        onClose={() => setIsTopicModalOpen(false)}
        onSubmit={handleCreateTopic}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        userName={userName}
        setUserName={setUserName}
        userRole={userRole}
        setUserRole={setUserRole}
        weeklyGoal={weeklyGoal}
        setWeeklyGoal={setWeeklyGoal}
        autoSync={autoSync}
        setAutoSync={setAutoSync}
        onExportData={handleExportData}
        currentUser={currentUser}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />
    </div>
  );
}
