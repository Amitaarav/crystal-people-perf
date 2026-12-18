import React from "react";
import { CrystalMark } from "@/components/CrystalIcons";

function ShimmerBar({ className }: { className: string }) {
  return <div className={`skeleton-shimmer rounded-md ${className}`} aria-hidden="true" />;
}

export function AppShellSkeleton() {
  return (
    <div
      className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]"
      aria-busy="true"
      aria-label="Loading Crystal People (Lite)"
    >
      <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5 sm:px-8">
          <div className="flex items-center gap-3">
            <CrystalMark className="h-6 w-8 text-[var(--ink-primary)]" />
            <div className="space-y-1.5">
              <ShimmerBar className="h-4 w-36" />
              <ShimmerBar className="h-2.5 w-44" />
            </div>
          </div>
          <ShimmerBar className="h-7 w-28 rounded-full" />
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-5 py-8 sm:px-8">
        <div className="space-y-2.5">
          <ShimmerBar className="h-8 w-72" />
          <ShimmerBar className="h-4 w-96 max-w-full" />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4"
            >
              <ShimmerBar className="h-4 w-32" />
              <ShimmerBar className="mt-2 h-3 w-24" />
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export function ManagerWorkspaceSkeleton() {
  return (
    <div
      className="min-h-screen bg-[var(--bg-canvas)]"
      aria-busy="true"
      aria-label="Loading manager workspace"
    >
      <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5 sm:px-8">
          <div className="flex items-center gap-3">
            <CrystalMark className="h-6 w-8 text-[var(--ink-primary)]" />
            <ShimmerBar className="h-4 w-40" />
          </div>
          <ShimmerBar className="h-8 w-24" />
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-5 py-6 sm:px-8">
        <div className="grid grid-cols-1 gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4 sm:grid-cols-4">
          <ShimmerBar className="h-10 w-full" />
          <ShimmerBar className="h-10 w-full" />
          <ShimmerBar className="h-10 w-full" />
          <ShimmerBar className="h-10 w-full" />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[320px_1fr]">
          <div className="space-y-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3">
            <ShimmerBar className="h-9 w-full" />
            {Array.from({ length: 7 }).map((_, i) => (
              <ShimmerBar key={i} className="h-12 w-full" />
            ))}
          </div>
          <div className="space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6">
            <ShimmerBar className="h-7 w-48" />
            <ShimmerBar className="h-12 w-full" />
            <ShimmerBar className="h-12 w-full" />
            <ShimmerBar className="h-12 w-full" />
            <ShimmerBar className="h-28 w-full" />
          </div>
        </div>
      </main>
    </div>
  );
}

export function EmployeeTimelineSkeleton() {
  return (
    <div
      className="min-h-screen bg-[var(--bg-canvas)]"
      aria-busy="true"
      aria-label="Loading employee timeline"
    >
      <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-5 py-3.5 sm:px-8">
          <div className="flex items-center gap-3">
            <CrystalMark className="h-6 w-8 text-[var(--ink-primary)]" />
            <ShimmerBar className="h-4 w-36" />
          </div>
          <ShimmerBar className="h-8 w-24" />
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-5 py-8 sm:px-8">
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-2">
            <ShimmerBar className="h-8 w-44" />
            <ShimmerBar className="h-4 w-56" />
          </div>
          <ShimmerBar className="h-9 w-48" />
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
          <ShimmerBar className="h-40 w-full" />
        </div>
        {Array.from({ length: 2 }).map((_, i) => (
          <div
            key={i}
            className="space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5"
          >
            <ShimmerBar className="h-6 w-40" />
            <ShimmerBar className="h-12 w-full" />
            <ShimmerBar className="h-14 w-full" />
          </div>
        ))}
      </main>
    </div>
  );
}

export function TextBlockSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="space-y-2 py-1" aria-busy="true" aria-label="Generating text">
      {Array.from({ length: lines }).map((_, idx) => (
        <ShimmerBar
          key={idx}
          className={`h-3.5 ${idx === lines - 1 ? "w-3/4" : "w-full"}`}
        />
      ))}
    </div>
  );
}
