"use client";

import React, { useState, useEffect } from "react";
import { X, Mail, Lock, User as UserIcon, LogIn, Sparkles } from "lucide-react";
import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";
import { loginWithEmail, registerWithEmail, loginWithGoogle } from "../lib/api";
import { User } from "../types";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: User, token: string) => void;
}

export default function AuthModal({
  isOpen,
  onClose,
  onAuthSuccess,
}: AuthModalProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Clear all fields whenever modal opens or switches mode so fields always start fresh
  useEffect(() => {
    if (isOpen) {
      setName("");
      setEmail("");
      setPassword("");
      setError(null);
    }
  }, [isOpen, mode]);

  if (!isOpen) return null;

  const googleClientId =
    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ||
    "YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com";

  // 🔑 Central success handler – clears old session, saves new one
  const commitSession = (user: User, token: string) => {
    try {
      // Remove every trace of the previous session
      localStorage.removeItem("codetrack_token");
      localStorage.removeItem("codetrack_user");
      localStorage.removeItem("codetrack_settings");

      // Persist new session
      localStorage.setItem("codetrack_token", token);
      localStorage.setItem("codetrack_user", JSON.stringify(user));

      // Fresh default settings for this user
      localStorage.setItem(
        "codetrack_settings",
        JSON.stringify({
          name: user.name,
          role: "Beginner",
          weeklyGoal: 10,
          autoSync: true,
        })
      );
    } catch {
      // Ignore storage errors (e.g. private browsing)
    }
    onAuthSuccess(user, token);
    onClose();
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === "register") {
        if (!name.trim()) throw new Error("Please enter your name");
        if (password.length < 6)
          throw new Error("Password must be at least 6 characters");
        const res = await registerWithEmail(name.trim(), email.trim(), password);
        commitSession(res.user, res.token || "");
      } else {
        const res = await loginWithEmail(email.trim(), password);
        commitSession(res.user, res.token || "");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credential: string) => {
    try {
      setLoading(true);
      setError(null);
      const res = await loginWithGoogle(credential);
      commitSession(res.user, res.token || "");
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to sign in with Google"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-fadeIn">
      <div className="bg-[#111726] border border-[#222f4b] rounded-3xl w-full max-w-md p-6 sm:p-7 shadow-2xl relative my-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-5 top-5 p-1.5 rounded-xl text-zinc-400 hover:text-white hover:bg-[#1a253e] transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Title */}
        <div className="flex flex-col gap-1 mb-5">
          <div className="flex items-center gap-2">
            <span className="text-[#b4f435] font-mono text-xl font-bold">&lt;/&gt;</span>
            <h2 className="text-xl font-bold text-white tracking-tight">
              {mode === "login" ? "Welcome back" : "Create your account"}
            </h2>
          </div>
          <p className="text-xs text-zinc-400">
            {mode === "login"
              ? "Sign in to track problems and sync your practice data"
              : "Join CodeTrack to build your DSA practice streak"}
          </p>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex rounded-xl bg-[#162033] p-1 border border-[#23314f] mb-5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`flex-1 py-2 rounded-lg transition cursor-pointer ${
              mode === "login"
                ? "bg-[#b4f435] text-black shadow-sm"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className={`flex-1 py-2 rounded-lg transition cursor-pointer ${
              mode === "register"
                ? "bg-[#b4f435] text-black shadow-sm"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-950/40 border border-rose-800/60 text-xs text-rose-300">
            {error}
          </div>
        )}

        {/* Google OAuth Section */}
        <div className="flex flex-col gap-3">
          <div className="w-full flex justify-center">
            {googleClientId && !googleClientId.startsWith("YOUR_GOOGLE") ? (
              <GoogleOAuthProvider clientId={googleClientId}>
                <div className="w-full flex justify-center">
                  <GoogleLogin
                    onSuccess={(credentialResponse) => {
                      if (credentialResponse.credential) {
                        handleGoogleSuccess(credentialResponse.credential);
                      }
                    }}
                    onError={() => {
                      setError("Google Sign-In failed or was closed.");
                    }}
                    theme="filled_black"
                    shape="pill"
                    size="large"
                    text={mode === "login" ? "signin_with" : "signup_with"}
                    width="340"
                  />
                </div>
              </GoogleOAuthProvider>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setError(
                    "Please add your NEXT_PUBLIC_GOOGLE_CLIENT_ID in Client/client/.env.local to enable Google popup."
                  );
                }}
                className="w-full py-2.5 px-4 rounded-full bg-[#172033] hover:bg-[#1f2b45] border border-[#2b3a5a] text-xs font-medium text-white flex items-center justify-center gap-3 transition cursor-pointer shadow-sm"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 my-2">
            <div className="flex-1 h-px bg-[#1d273f]" />
            <span className="text-[11px] text-zinc-500 font-medium uppercase">
              Or with email
            </span>
            <div className="flex-1 h-px bg-[#1d273f]" />
          </div>
        </div>

        {/* Email & Password Form */}
        <form onSubmit={handleEmailSubmit} autoComplete="off" className="flex flex-col gap-3.5 text-xs">
          {mode === "register" && (
            <div>
              <label className="block text-zinc-300 font-medium mb-1">
                Your Name
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  autoComplete="off"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ritesh Awadhiya"
                  className="w-full bg-[#162033] border border-[#23314f] rounded-xl py-2 pl-9 pr-3 text-white placeholder-zinc-500 focus:outline-none focus:border-[#b4f435] transition"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-zinc-300 font-medium mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                autoComplete="off"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full bg-[#162033] border border-[#23314f] rounded-xl py-2 pl-9 pr-3 text-white placeholder-zinc-500 focus:outline-none focus:border-[#b4f435] transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-zinc-300 font-medium mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full bg-[#162033] border border-[#23314f] rounded-xl py-2 pl-9 pr-3 text-white placeholder-zinc-500 focus:outline-none focus:border-[#b4f435] transition"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-2.5 rounded-xl bg-[#b4f435] hover:bg-[#a2dd2e] text-black font-semibold text-xs tracking-wide flex items-center justify-center gap-2 transition duration-150 cursor-pointer shadow-md disabled:opacity-50"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>
              {loading
                ? "Processing..."
                : mode === "login"
                ? "Sign In"
                : "Create Account"}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
