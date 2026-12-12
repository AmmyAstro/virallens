"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import DocumentLibrary from "@/components/DocumentLibrary";

export default function DashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading, logout } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/");
    }
  }, [isLoading, isAuthenticated, router]);

  const handleLogout = async () => {
    try {
      await logout();
      router.replace("/");
    } catch {
      alert("Unable to sign out. Please try again.");
    }
  };

  if (isLoading || !isAuthenticated) {
    return (
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden text-white">
        <div className="absolute inset-0">
          <img
            src="/hero-bg.webp"
            alt=""
            className="h-full w-full object-cover scale-105 blur-[6px]"
          />
          <div className="absolute inset-0 bg-[#070515]/65" />
        </div>
        <div className="relative z-10 text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-purple-500 border-t-transparent" />
          <p className="mt-4 text-sm text-white/50">Loading your workspace...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden text-white">
      {/* Background image + overlay */}
      <div className="absolute inset-0">
        <img
          src="/hero-bg.webp"
          alt=""
          className="h-full w-full object-cover scale-105 blur-[6px]"
        />
        <div className="absolute inset-0 bg-[#070515]/60" />
      </div>

      <div className="relative z-10 flex min-h-screen">
        {/* Sidebar */}
        <aside className="flex w-64 shrink-0 flex-col border-r border-white/10 bg-white/[0.04] backdrop-blur-xl">
          {/* Logo */}
          <div className="flex items-center gap-3 px-6 py-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/20 text-lg font-bold text-purple-300">
              V
            </div>
            <span className="text-xl font-bold tracking-tight">virallens</span>
          </div>

          {/* Search */}
          <div className="px-4 pb-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Search..."
                className="w-full rounded-xl border border-white/10 bg-white/[0.06] py-2.5 pl-10 pr-4 text-sm text-white placeholder-white/40 outline-none focus:border-purple-400/40"
              />
              <svg
                className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 px-3">
            {[
              { name: "Home", active: true, count: null },
              { name: "Documents", active: false, count: 12 },
              { name: "Chat", active: false, count: null },
              { name: "APIs", active: false, count: null },
              { name: "Subscription", active: false, count: null },
              { name: "Settings", active: false, count: null },
            ].map((item) => (
              <a
                key={item.name}
                href="#"
                className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-sm transition ${
                  item.active
                    ? "bg-white/10 text-white"
                    : "text-white/60 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span>{item.name}</span>
                {item.count && (
                  <span className="rounded-full bg-purple-500/20 px-2 py-0.5 text-xs text-purple-300">
                    {item.count}
                  </span>
                )}
              </a>
            ))}
          </nav>

          {/* Bottom user + logout */}
          <div className="border-t border-white/10 p-4">
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-purple-500/30 text-sm font-medium">
                {user?.email?.[0]?.toUpperCase() || "U"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{user?.email}</p>
                <p className="text-xs text-white/40">Pro Member</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full rounded-xl border border-white/10 py-2 text-sm text-white/70 transition hover:bg-white/5 hover:text-white"
            >
              Sign Out
            </button>
          </div>
        </aside>

        {/* Main content */}
        <div className="flex flex-1 flex-col">
          {/* Top bar */}
          <header className="flex items-center justify-between border-b border-white/10 px-8 py-5">
            <div>
              <button className="mb-1 flex items-center gap-1 text-sm text-white/50 hover:text-white">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back to Workspace
              </button>
              <h1 className="text-2xl font-bold">My Files & Assets</h1>
            </div>

            <div className="flex items-center gap-3">
              <button className="rounded-full border border-white/15 px-5 py-2 text-sm transition hover:bg-white/10">
                Share
              </button>
              <button className="rounded-full bg-purple-600 px-5 py-2 text-sm font-medium transition hover:bg-purple-500">
                + Add Collaborator
              </button>
            </div>
          </header>

          {/* Content area */}
     <DocumentLibrary />
        </div>
      </div>
    </main>
  );
}