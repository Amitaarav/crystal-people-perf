"use client";

import React, { useMemo, useState } from "react";
import type { Employee, Review, StorageMode } from "@/lib/types";
import {
  CrystalMark,
  LogoutIcon,
  SparkleIcon,
  SpinnerIcon,
} from "@/components/CrystalIcons";
import { TextBlockSkeleton } from "@/components/Skeletons";

interface EmployeeDashboardProps {
  employee: Employee;
  reviews: Review[];
  storageMode: StorageMode;
  onSignOut: () => void;
}

function formatMonthLabel(isoMonth: string): string {
  const [year, month] = isoMonth.slice(0, 7).split("-");
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

function averageOf(r: Review): number {
  return (r.output_quality + r.attendance + r.teamwork) / 3;
}

function TrendChart({ reviews }: { reviews: Review[] }) {
  const chronological = useMemo(
    () => [...reviews].sort((a, b) => a.month.localeCompare(b.month)),
    [reviews]
  );

  if (chronological.length < 2) return null;

  const width = 560;
  const height = 160;
  const padX = 36;
  const padY = 20;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const xFor = (idx: number) =>
    padX + (idx / (chronological.length - 1)) * innerW;
  const yFor = (score: number) =>
    padY + ((5 - score) / 4) * innerH;

  const buildPath = (getter: (r: Review) => number) =>
    chronological
      .map((r, idx) => `${idx === 0 ? "M" : "L"}${xFor(idx)},${yFor(getter(r))}`)
      .join(" ");

  return (
    <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
          Score Trajectory (1–5)
        </h2>
        <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--ink-secondary)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#183B8C]" />
            Output Quality
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#0F6E56]" />
            Attendance
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#9E472A]" />
            Teamwork
          </span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="mt-4 h-40 w-full overflow-visible"
        role="img"
        aria-label="Monthly score trend chart across Output Quality, Attendance, and Teamwork"
      >
        {[1, 2, 3, 4, 5].map((tick) => {
          const y = yFor(tick);
          return (
            <g key={tick}>
              <line
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="rgba(17,19,21,0.08)"
                strokeWidth="1"
              />
              <text
                x={padX - 10}
                y={y + 4}
                textAnchor="end"
                className="fill-[var(--ink-muted)] font-mono text-[10px]"
              >
                {tick}
              </text>
            </g>
          );
        })}

        <path
          d={buildPath((r) => r.output_quality)}
          fill="none"
          stroke="#183B8C"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d={buildPath((r) => r.attendance)}
          fill="none"
          stroke="#0F6E56"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d={buildPath((r) => r.teamwork)}
          fill="none"
          stroke="#9E472A"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {chronological.map((r, idx) => {
          const x = xFor(idx);
          return (
            <g key={r.id}>
              <circle
                cx={x}
                cy={yFor(r.output_quality)}
                r="3.5"
                fill="#183B8C"
              />
              <circle
                cx={x}
                cy={yFor(r.attendance)}
                r="3.5"
                fill="#0F6E56"
              />
              <circle cx={x} cy={yFor(r.teamwork)} r="3.5" fill="#9E472A" />
              <text
                x={x}
                y={height - 2}
                textAnchor="middle"
                className="fill-[var(--ink-muted)] font-mono text-[10px]"
              >
                {r.month.slice(0, 7)}
              </text>
            </g>
          );
        })}
      </svg>
    </section>
  );
}

export function EmployeeDashboard({
  employee,
  reviews,
  storageMode,
  onSignOut,
}: EmployeeDashboardProps) {
  const [summary, setSummary] = useState<string | null>(null);
  const [nextSteps, setNextSteps] = useState<string[]>([]);
  const [aiProvider, setAiProvider] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const orderedReviews = useMemo(
    () => [...reviews].sort((a, b) => b.month.localeCompare(a.month)),
    [reviews]
  );

  const handleGenerateGrowthSummary = async () => {
    setAiError(null);
    setIsGenerating(true);
    try {
      const res = await fetch("/api/ai/growth-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employeeId: employee.id }),
      });
      const data = (await res.json()) as {
        summary?: string;
        nextSteps?: string[];
        provider?: string;
        error?: string;
      };
      if (!res.ok || !data.summary) {
        setAiError(data.error || "Failed to generate growth summary.");
        return;
      }
      setSummary(data.summary);
      setNextSteps(data.nextSteps ?? []);
      setAiProvider(data.provider ?? null);
    } catch {
      setAiError("Network error while generating growth summary.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* Top Bar */}
      <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-5 py-3.5 sm:px-8">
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

      <main className="mx-auto max-w-4xl space-y-6 px-5 py-8 sm:px-8">
        {/* Employee Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[var(--ink-primary)]">
              {employee.name}
            </h1>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              {employee.title} · {orderedReviews.length} monthly{" "}
              {orderedReviews.length === 1 ? "check-in" : "check-ins"} recorded
            </p>
          </div>
          <button
            type="button"
            disabled={isGenerating || orderedReviews.length === 0}
            onClick={handleGenerateGrowthSummary}
            className="btn-tactile inline-flex items-center gap-2 rounded-md bg-[var(--accent-azurite)] px-4 py-2 text-xs font-medium text-[#FAF9F6] hover:bg-[var(--accent-azurite-hover)] disabled:opacity-50"
          >
            {isGenerating ? (
              <SpinnerIcon className="h-3.5 w-3.5" />
            ) : (
              <SparkleIcon className="h-3.5 w-3.5" />
            )}
            {isGenerating ? "Synthesizing..." : "Generate AI Growth Summary"}
          </button>
        </div>

        {/* AI Growth Summary */}
        {aiError && (
          <div
            role="alert"
            className="rounded-lg border border-[var(--accent-copper)]/40 bg-[var(--accent-copper-tint)] px-4 py-3 text-sm text-[var(--accent-copper)]"
          >
            {aiError}
          </div>
        )}

        {isGenerating && (
          <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent-azurite)]">
              <SpinnerIcon className="h-3.5 w-3.5" />
              Synthesizing Growth Summary...
            </span>
            <div className="mt-3">
              <TextBlockSkeleton lines={4} />
            </div>
          </section>
        )}

        {!isGenerating && summary && (
          <section className="rounded-xl border border-[var(--accent-azurite)]/30 bg-[var(--bg-elevated)] p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent-azurite)]">
                <SparkleIcon className="h-3.5 w-3.5" />
                AI Growth Summary
              </span>
              {aiProvider && (
                <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                  Source: {aiProvider}
                </span>
              )}
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-primary)]">
              {summary}
            </p>
            {nextSteps.length > 0 && (
              <ul className="mt-3 space-y-1.5 border-t border-[var(--border-hairline)] pt-3 text-xs text-[var(--ink-secondary)]">
                {nextSteps.map((step, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="font-mono text-[var(--accent-azurite)]">
                      →
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {/* Trend Chart */}
        <TrendChart reviews={orderedReviews} />

        {/* Monthly Timeline */}
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            Monthly Feedback Timeline
          </h2>

          {orderedReviews.length === 0 ? (
            <div className="mt-3 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-elevated)] px-6 py-12 text-center">
              <p className="font-display text-lg font-medium text-[var(--ink-primary)]">
                No check-ins recorded yet
              </p>
              <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                Once your manager submits a monthly check-in, your scores and
                feedback will appear here.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {orderedReviews.map((rev, idx) => {
                const previous = orderedReviews[idx + 1];
                const delta = previous
                  ? averageOf(rev) - averageOf(previous)
                  : null;

                return (
                  <article
                    key={rev.id}
                    className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
                      <div className="flex items-center gap-3">
                        <h3 className="font-display text-lg font-semibold text-[var(--ink-primary)]">
                          {formatMonthLabel(rev.month)}
                        </h3>
                        {delta !== null && (
                          <span
                            className={`rounded px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums ${
                              delta >= 0
                                ? "bg-[var(--accent-azurite-tint)] text-[var(--accent-azurite)]"
                                : "bg-[var(--accent-copper-tint)] text-[var(--accent-copper)]"
                            }`}
                          >
                            {delta >= 0
                              ? `+${delta.toFixed(1)} vs prior`
                              : `${delta.toFixed(1)} vs prior`}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {rev.ai_assisted && (
                          <span className="inline-flex items-center gap-1 rounded bg-[var(--bg-canvas)] px-2 py-0.5 font-mono text-[11px] text-[var(--ink-muted)]">
                            <SparkleIcon className="h-3 w-3" />
                            AI-assisted draft
                          </span>
                        )}
                        <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
                          Avg {averageOf(rev).toFixed(1)} / 5
                        </span>
                      </div>
                    </div>

                    <dl className="mt-4 grid grid-cols-3 gap-4">
                      <div>
                        <dt className="text-xs text-[var(--ink-muted)]">
                          Output Quality
                        </dt>
                        <dd className="mt-0.5 font-mono text-base font-semibold tabular-nums">
                          {rev.output_quality} / 5
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[var(--ink-muted)]">
                          Attendance
                        </dt>
                        <dd className="mt-0.5 font-mono text-base font-semibold tabular-nums">
                          {rev.attendance} / 5
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[var(--ink-muted)]">
                          Teamwork
                        </dt>
                        <dd className="mt-0.5 font-mono text-base font-semibold tabular-nums">
                          {rev.teamwork} / 5
                        </dd>
                      </div>
                    </dl>

                    <p className="mt-4 border-t border-[var(--border-hairline)] pt-3 text-sm leading-relaxed text-[var(--ink-primary)]">
                      {rev.comment}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
