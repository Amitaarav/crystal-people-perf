"use client";

import React, { useMemo, useState } from "react";
import type { Employee, Review, StorageMode } from "@/lib/types";
import {
  AlertIcon,
  CheckIcon,
  CrystalMark,
  LogoutIcon,
  SearchIcon,
  SparkleIcon,
  SpinnerIcon,
} from "@/components/CrystalIcons";
import { TextBlockSkeleton } from "@/components/Skeletons";

interface ManagerDashboardProps {
  manager: Employee;
  employees: Employee[];
  initialReviews: Review[];
  storageMode: StorageMode;
  onSignOut: () => void;
}

const AVAILABLE_MONTHS = [
  { value: "2026-12-01", label: "December 2026" },
  { value: "2026-11-01", label: "November 2026" },
  { value: "2026-10-01", label: "October 2026" },
];

function avgScore(r: Review): number {
  return (r.output_quality + r.attendance + r.teamwork) / 3;
}

function ScoreSelector({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (score: number) => void;
}) {
  return (
    <div className="flex flex-col justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 sm:flex-row sm:items-center">
      <span className="text-sm font-medium text-[var(--ink-primary)]">
        {label}
      </span>
      <div className="flex items-center gap-1.5" role="group" aria-label={label}>
        {[1, 2, 3, 4, 5].map((num) => {
          const active = value === num;
          return (
            <button
              key={num}
              type="button"
              onClick={() => onChange(num)}
              aria-pressed={active}
              className={`btn-tactile h-8 w-8 rounded-md font-mono text-xs font-medium tabular-nums ${
                active
                  ? "bg-[var(--accent-azurite)] text-[#FAF9F6]"
                  : "border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
              }`}
            >
              {num}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ManagerDashboard({
  manager,
  employees,
  initialReviews,
  storageMode,
  onSignOut,
}: ManagerDashboardProps) {
  const team = useMemo(
    () => employees.filter((e) => e.role === "employee"),
    [employees]
  );

  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [selectedMonth, setSelectedMonth] = useState("2026-12-01");
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>(
    team[0]?.id ?? ""
  );
  const [searchQuery, setSearchQuery] = useState("");

  // Review form state
  const [outputQuality, setOutputQuality] = useState(4);
  const [attendance, setAttendance] = useState(4);
  const [teamwork, setTeamwork] = useState(4);
  const [bulletNotes, setBulletNotes] = useState("");
  const [comment, setComment] = useState("");
  const [aiAssisted, setAiAssisted] = useState(false);
  const [aiProvider, setAiProvider] = useState<string | null>(null);
  const [consistencyWarning, setConsistencyWarning] = useState<string | null>(
    null
  );
  const [isDrafting, setIsDrafting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  const monthReviews = useMemo(
    () => reviews.filter((r) => r.month === selectedMonth),
    [reviews, selectedMonth]
  );

  const reviewByEmployeeForMonth = useMemo(() => {
    const map = new Map<string, Review>();
    for (const r of monthReviews) {
      map.set(r.employee_id, r);
    }
    return map;
  }, [monthReviews]);

  const previousMonthMap = useMemo(() => {
    const idx = AVAILABLE_MONTHS.findIndex((m) => m.value === selectedMonth);
    const prevMonth =
      idx >= 0 && idx + 1 < AVAILABLE_MONTHS.length
        ? AVAILABLE_MONTHS[idx + 1].value
        : null;
    const map = new Map<string, Review>();
    if (!prevMonth) return map;
    for (const r of reviews) {
      if (r.month === prevMonth) {
        map.set(r.employee_id, r);
      }
    }
    return map;
  }, [reviews, selectedMonth]);

  const teamAverages = useMemo(() => {
    if (monthReviews.length === 0) {
      return { output: "—", attendance: "—", teamwork: "—" };
    }
    const sum = monthReviews.reduce(
      (acc, r) => ({
        output: acc.output + r.output_quality,
        attendance: acc.attendance + r.attendance,
        teamwork: acc.teamwork + r.teamwork,
      }),
      { output: 0, attendance: 0, teamwork: 0 }
    );
    const n = monthReviews.length;
    return {
      output: (sum.output / n).toFixed(1),
      attendance: (sum.attendance / n).toFixed(1),
      teamwork: (sum.teamwork / n).toFixed(1),
    };
  }, [monthReviews]);

  const filteredTeam = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return team.filter((emp) => {
      if (!q) return true;
      return (
        emp.name.toLowerCase().includes(q) ||
        emp.title.toLowerCase().includes(q)
      );
    });
  }, [team, searchQuery]);

  const selectedEmployee = useMemo(
    () => team.find((e) => e.id === selectedEmployeeId) ?? team[0] ?? null,
    [team, selectedEmployeeId]
  );

  const existingReview = selectedEmployee
    ? reviewByEmployeeForMonth.get(selectedEmployee.id) ?? null
    : null;

  const selectedPastReviews = useMemo(() => {
    if (!selectedEmployee) return [];
    return reviews
      .filter(
        (r) =>
          r.employee_id === selectedEmployee.id && r.month !== selectedMonth
      )
      .sort((a, b) => b.month.localeCompare(a.month));
  }, [reviews, selectedEmployee, selectedMonth]);

  const selectEmployee = (empId: string) => {
    setSelectedEmployeeId(empId);
    setFormError(null);
    setSubmitSuccess(null);
    setConsistencyWarning(null);
    setAiProvider(null);
    setAiAssisted(false);
    setBulletNotes("");
    setComment("");
    setOutputQuality(4);
    setAttendance(4);
    setTeamwork(4);
  };

  const handleDraftWithAI = async () => {
    if (!selectedEmployee) return;
    setFormError(null);
    setConsistencyWarning(null);
    setIsDrafting(true);

    try {
      const res = await fetch("/api/ai/draft-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeName: selectedEmployee.name,
          employeeTitle: selectedEmployee.title,
          outputQuality,
          attendance,
          teamwork,
          bulletNotes,
          pastComments: selectedPastReviews.map((r) => r.comment),
        }),
      });
      const data = (await res.json()) as {
        draft?: string;
        consistencyWarning?: string | null;
        provider?: string;
        error?: string;
      };

      if (!res.ok || !data.draft) {
        setFormError(data.error || "Could not draft review comment.");
        return;
      }

      setComment(data.draft);
      setAiAssisted(true);
      setAiProvider(data.provider ?? null);
      setConsistencyWarning(data.consistencyWarning ?? null);
    } catch {
      setFormError("Network error while calling AI Review Assistant.");
    } finally {
      setIsDrafting(false);
    }
  };

  const handleSubmitReview = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedEmployee) return;

    setFormError(null);
    setSubmitSuccess(null);
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employee_id: selectedEmployee.id,
          month: selectedMonth,
          output_quality: outputQuality,
          attendance,
          teamwork,
          comment,
          ai_assisted: aiAssisted,
        }),
      });
      const data = (await res.json()) as { review?: Review; error?: string };

      if (!res.ok || !data.review) {
        setFormError(data.error || "Failed to save review.");
        return;
      }

      setReviews((prev) => [data.review!, ...prev]);
      setSubmitSuccess(
        `Saved ${selectedMonth.slice(0, 7)} check-in for ${selectedEmployee.name}.`
      );
      setBulletNotes("");
      setComment("");
      setConsistencyWarning(null);
    } catch {
      setFormError("Network error while saving review.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* Top Bar */}
      <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5 sm:px-8">
          <div className="flex items-center gap-3">
            <CrystalMark className="h-6 w-8 text-[var(--ink-primary)]" />
            <div className="leading-tight">
              <span className="block font-display text-base font-semibold tracking-tight">
                Crystal People (Lite)
              </span>
              <span className="hidden text-[10px] text-[var(--ink-muted)] sm:block">
                Cold Chain Solution Company
              </span>
            </div>
            <span className="hidden rounded bg-[var(--accent-azurite-tint)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--accent-azurite)] sm:inline">
              Manager · {manager.name}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden font-mono text-[11px] text-[var(--ink-muted)] sm:inline">
              {storageMode === "supabase" ? "Supabase" : "Local Demo Store"}
            </span>
            <button
              type="button"
              onClick={onSignOut}
              className="btn-tactile inline-flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
            >
              <LogoutIcon className="h-3.5 w-3.5" />
              Switch User
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-6 sm:px-8">
        {/* Month Selector & Team Progress Summary */}
        <section className="grid grid-cols-1 gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4 sm:grid-cols-2 lg:grid-cols-5 lg:items-center">
          <div className="lg:col-span-2">
            <label
              htmlFor="review-month"
              className="block text-xs font-medium text-[var(--ink-muted)]"
            >
              Check-In Cycle
            </label>
            <div className="mt-1 flex items-center gap-3">
              <select
                id="review-month"
                value={selectedMonth}
                onChange={(e) => {
                  setSelectedMonth(e.target.value);
                  setFormError(null);
                  setSubmitSuccess(null);
                }}
                className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1.5 text-sm font-medium text-[var(--ink-primary)] focus:border-[var(--accent-azurite)] focus:outline-none"
              >
                {AVAILABLE_MONTHS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
              <span className="font-mono text-xs text-[var(--ink-secondary)] tabular-nums">
                {monthReviews.length} / {team.length} reviewed
              </span>
            </div>
          </div>

          <div>
            <span className="block text-xs text-[var(--ink-muted)]">
              Avg Output Quality
            </span>
            <span className="mt-0.5 block font-mono text-lg font-semibold tabular-nums">
              {teamAverages.output}
            </span>
          </div>
          <div>
            <span className="block text-xs text-[var(--ink-muted)]">
              Avg Attendance
            </span>
            <span className="mt-0.5 block font-mono text-lg font-semibold tabular-nums">
              {teamAverages.attendance}
            </span>
          </div>
          <div>
            <span className="block text-xs text-[var(--ink-muted)]">
              Avg Teamwork
            </span>
            <span className="mt-0.5 block font-mono text-lg font-semibold tabular-nums">
              {teamAverages.teamwork}
            </span>
          </div>
        </section>

        {/* Two-Pane Workspace */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[320px_1fr] lg:items-start">
          {/* Left Pane: 20-Employee Roster */}
          <aside className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3">
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search 20 team members..."
                aria-label="Search team roster"
                className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-1.5 pl-9 pr-3 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-azurite)] focus:outline-none"
              />
            </div>

            <div className="mt-3 max-h-[540px] space-y-1 overflow-y-auto pr-1">
              {filteredTeam.map((emp) => {
                const isSelected = selectedEmployee?.id === emp.id;
                const currentRev = reviewByEmployeeForMonth.get(emp.id);
                const prevRev = previousMonthMap.get(emp.id);
                const delta =
                  currentRev && prevRev
                    ? avgScore(currentRev) - avgScore(prevRev)
                    : null;

                return (
                  <button
                    key={emp.id}
                    type="button"
                    onClick={() => selectEmployee(emp.id)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left transition-colors duration-150 ${
                      isSelected
                        ? "bg-[var(--accent-azurite-tint)] text-[var(--ink-primary)]"
                        : "hover:bg-[var(--bg-canvas)]"
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <div className="truncate text-sm font-medium text-[var(--ink-primary)]">
                        {emp.name}
                      </div>
                      <div className="truncate text-xs text-[var(--ink-muted)]">
                        {emp.title}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      {delta !== null && (
                        <span
                          className={`font-mono text-[11px] tabular-nums ${
                            delta >= 0
                              ? "text-[var(--accent-azurite)]"
                              : "text-[var(--accent-copper)]"
                          }`}
                        >
                          {delta >= 0 ? `+${delta.toFixed(1)}` : delta.toFixed(1)}
                        </span>
                      )}
                      {currentRev ? (
                        <span
                          title="Reviewed this month"
                          className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent-azurite)] text-[#FAF9F6]"
                        >
                          <CheckIcon className="h-3 w-3" />
                        </span>
                      ) : (
                        <span className="rounded border border-[var(--border-hairline)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--ink-muted)]">
                          Pending
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right Pane: Check-In Form or Completed Review */}
          <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6">
            {selectedEmployee && (
              <>
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
                  <div>
                    <h1 className="font-display text-2xl font-semibold tracking-tight text-[var(--ink-primary)]">
                      {selectedEmployee.name}
                    </h1>
                    <p className="text-sm text-[var(--ink-secondary)]">
                      {selectedEmployee.title} · {selectedEmployee.email}
                    </p>
                  </div>
                  <span className="font-mono text-xs text-[var(--ink-muted)]">
                    {selectedMonth.slice(0, 7)}
                  </span>
                </div>

                {submitSuccess && (
                  <div
                    role="status"
                    className="mt-4 flex items-center gap-2 rounded-lg border border-[var(--accent-azurite)]/30 bg-[var(--accent-azurite-tint)] px-4 py-3 text-sm text-[var(--ink-primary)]"
                  >
                    <CheckIcon className="h-4 w-4 text-[var(--accent-azurite)]" />
                    <span>{submitSuccess}</span>
                  </div>
                )}

                {existingReview ? (
                  <div className="mt-5 space-y-5">
                    <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-azurite)]">
                          Check-In Recorded
                        </span>
                        {existingReview.ai_assisted && (
                          <span className="inline-flex items-center gap-1 rounded bg-[var(--accent-azurite-tint)] px-2 py-0.5 font-mono text-[11px] text-[var(--accent-azurite)]">
                            <SparkleIcon className="h-3 w-3" />
                            AI-Assisted
                          </span>
                        )}
                      </div>
                      <dl className="mt-4 grid grid-cols-3 gap-4 border-y border-[var(--border-hairline)] py-3">
                        <div>
                          <dt className="text-xs text-[var(--ink-muted)]">
                            Output Quality
                          </dt>
                          <dd className="mt-0.5 font-mono text-lg font-semibold tabular-nums">
                            {existingReview.output_quality} / 5
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[var(--ink-muted)]">
                            Attendance
                          </dt>
                          <dd className="mt-0.5 font-mono text-lg font-semibold tabular-nums">
                            {existingReview.attendance} / 5
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[var(--ink-muted)]">
                            Teamwork
                          </dt>
                          <dd className="mt-0.5 font-mono text-lg font-semibold tabular-nums">
                            {existingReview.teamwork} / 5
                          </dd>
                        </div>
                      </dl>
                      <p className="mt-4 text-sm leading-relaxed text-[var(--ink-primary)]">
                        {existingReview.comment}
                      </p>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitReview} className="mt-5 space-y-5">
                    <div className="space-y-2.5">
                      <ScoreSelector
                        label="Output Quality"
                        value={outputQuality}
                        onChange={setOutputQuality}
                      />
                      <ScoreSelector
                        label="Attendance"
                        value={attendance}
                        onChange={setAttendance}
                      />
                      <ScoreSelector
                        label="Teamwork"
                        value={teamwork}
                        onChange={setTeamwork}
                      />
                    </div>

                    {/* AI Review Assistant */}
                    <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label
                          htmlFor="bullet-notes"
                          className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]"
                        >
                          Rough Notes for AI Review Assistant
                        </label>
                        <button
                          type="button"
                          disabled={isDrafting}
                          onClick={handleDraftWithAI}
                          className="btn-tactile inline-flex items-center gap-1.5 rounded-md border border-[var(--accent-azurite)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--accent-azurite)] hover:bg-[var(--accent-azurite-tint)] disabled:opacity-50"
                        >
                          {isDrafting ? (
                            <SpinnerIcon className="h-3.5 w-3.5" />
                          ) : (
                            <SparkleIcon className="h-3.5 w-3.5" />
                          )}
                          {isDrafting ? "Drafting..." : "Draft with AI"}
                        </button>
                      </div>
                      <textarea
                        id="bullet-notes"
                        rows={2}
                        value={bulletNotes}
                        onChange={(e) => setBulletNotes(e.target.value)}
                        placeholder="- Shipped checkout accessibility pass on time&#10;- Interrupted teammates twice in design review; needs calmer handoffs"
                        className="mt-2 w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-azurite)] focus:outline-none"
                      />
                      <p className="mt-1.5 text-[11px] text-[var(--ink-muted)]">
                        AI drafts a score-consistent comment strictly from your
                        notes—no invented facts. You review and edit before
                        submitting.
                      </p>
                    </div>

                    {consistencyWarning && (
                      <div
                        role="status"
                        className="flex items-start gap-2.5 rounded-lg border border-[var(--accent-copper)]/40 bg-[var(--accent-copper-tint)] px-3.5 py-3 text-xs text-[var(--accent-copper)]"
                      >
                        <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{consistencyWarning}</span>
                      </div>
                    )}

                    {/* Final Editable Comment */}
                    <div>
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor="final-comment"
                          className="text-sm font-medium text-[var(--ink-primary)]"
                        >
                          Written Feedback
                        </label>
                        {aiProvider && (
                          <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                            Drafted via {aiProvider}
                          </span>
                        )}
                      </div>
                      {isDrafting ? (
                        <div className="mt-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-3">
                          <TextBlockSkeleton lines={3} />
                        </div>
                      ) : (
                        <textarea
                          id="final-comment"
                          rows={4}
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          placeholder="Write or refine specific feedback for this month's check-in..."
                          className="mt-1.5 w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-azurite)] focus:outline-none"
                        />
                      )}
                    </div>

                    {formError && (
                      <p
                        role="alert"
                        className="text-xs font-medium text-[var(--accent-copper)]"
                      >
                        {formError}
                      </p>
                    )}

                    <div className="flex items-center justify-end">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="btn-tactile inline-flex items-center justify-center gap-2 rounded-md bg-[var(--accent-azurite)] px-5 py-2.5 text-sm font-medium text-[#FAF9F6] hover:bg-[var(--accent-azurite-hover)] disabled:opacity-50"
                      >
                        {isSubmitting && <SpinnerIcon className="h-4 w-4" />}
                        {isSubmitting
                          ? "Submitting..."
                          : "Submit Monthly Check-In"}
                      </button>
                    </div>
                  </form>
                )}

                {/* Recent History Context */}
                {selectedPastReviews.length > 0 && (
                  <div className="mt-8 border-t border-[var(--border-hairline)] pt-5">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                      Previous Months ({selectedPastReviews.length})
                    </h2>
                    <div className="mt-3 space-y-2.5">
                      {selectedPastReviews.map((rev) => (
                        <div
                          key={rev.id}
                          className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-3 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono font-medium text-[var(--ink-primary)]">
                              {rev.month.slice(0, 7)}
                            </span>
                            <span className="font-mono text-[var(--ink-secondary)] tabular-nums">
                              Quality {rev.output_quality} · Attendance{" "}
                              {rev.attendance} · Teamwork {rev.teamwork}
                            </span>
                          </div>
                          <p className="mt-1.5 leading-relaxed text-[var(--ink-secondary)]">
                            {rev.comment}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
