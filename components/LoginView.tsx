"use client";

import React, { useMemo, useState } from "react";
import type { Employee, StorageMode } from "@/lib/types";
import {
  ArrowRightIcon,
  CrystalMark,
  SearchIcon,
  SpinnerIcon,
} from "@/components/CrystalIcons";

interface LoginViewProps {
  employees: Employee[];
  storageMode: StorageMode;
  onLoginSuccess: (user: Employee) => void;
}

export function LoginView({
  employees,
  storageMode,
  onLoginSuccess,
}: LoginViewProps) {
  const [query, setQuery] = useState("");
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const managers = useMemo(
    () => employees.filter((e) => e.role === "manager"),
    [employees]
  );

  const teamMembers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return employees
      .filter((e) => e.role === "employee")
      .filter((e) => {
        if (!q) return true;
        return (
          e.name.toLowerCase().includes(q) ||
          e.title.toLowerCase().includes(q) ||
          e.email.toLowerCase().includes(q)
        );
      });
  }, [employees, query]);

  const handleSignIn = async (employee: Employee) => {
    setError(null);
    setLoadingId(employee.id);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employeeId: employee.id }),
      });
      const data = (await res.json()) as { user?: Employee; error?: string };
      if (!res.ok || !data.user) {
        setError(data.error || "Sign-in failed.");
        return;
      }
      onLoginSuccess(data.user);
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <CrystalMark className="h-7 w-9 text-[var(--ink-primary)]" />
            <div className="leading-tight">
              <span className="block font-display text-lg font-semibold tracking-tight">
                Crystal People (Lite)
              </span>
              <span className="block text-[11px] text-[var(--ink-muted)]">
                Crystal · Cold Chain Solution Company
              </span>
            </div>
          </div>
          <span className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-1 font-mono text-[11px] text-[var(--ink-secondary)]">
            {storageMode === "supabase"
              ? "Supabase Postgres"
              : "Local Demo Store"}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8 lg:py-14">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[var(--ink-primary)] sm:text-4xl">
            Monthly Performance Check-Ins
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
            Select a role below to enter Crystal Group&apos;s check-in workspace.
            Managers score team members across Output Quality, Attendance, and
            Teamwork; employees review their feedback timeline.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-lg border border-[var(--accent-copper)]/40 bg-[var(--accent-copper-tint)] px-4 py-3 text-sm text-[var(--accent-copper)]"
          >
            {error}
          </div>
        )}

        {/* Manager Role */}
        <section className="mt-8">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            Manager Account
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {managers.map((mgr) => (
              <button
                key={mgr.id}
                type="button"
                disabled={loadingId !== null}
                onClick={() => handleSignIn(mgr)}
                className="btn-tactile flex items-center justify-between rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-4 text-left hover:border-[var(--accent-azurite)]"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display text-base font-semibold text-[var(--ink-primary)]">
                      {mgr.name}
                    </span>
                    <span className="rounded bg-[var(--accent-azurite-tint)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--accent-azurite)]">
                      Manager
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                    {mgr.title}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-azurite)]">
                  {loadingId === mgr.id ? (
                    <>
                      <SpinnerIcon className="h-3.5 w-3.5" />
                      Entering...
                    </>
                  ) : (
                    <>
                      Enter
                      <ArrowRightIcon className="h-3.5 w-3.5" />
                    </>
                  )}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Employee Accounts (20 team members) */}
        <section className="mt-10">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Team Members ({teamMembers.length})
            </h2>
            <div className="relative w-full sm:w-64">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by name or role..."
                aria-label="Filter team members"
                className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-elevated)] py-1.5 pl-9 pr-3 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-azurite)] focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {teamMembers.map((emp) => (
              <button
                key={emp.id}
                type="button"
                disabled={loadingId !== null}
                onClick={() => handleSignIn(emp)}
                className="btn-tactile flex items-center justify-between rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-3 text-left hover:border-[var(--border-strong)]"
              >
                <div className="min-w-0 pr-2">
                  <div className="truncate text-sm font-medium text-[var(--ink-primary)]">
                    {emp.name}
                  </div>
                  <div className="truncate text-xs text-[var(--ink-muted)]">
                    {emp.title}
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] text-[var(--accent-azurite)]">
                  {loadingId === emp.id ? (
                    <SpinnerIcon className="h-3.5 w-3.5" />
                  ) : (
                    "View"
                  )}
                </span>
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
