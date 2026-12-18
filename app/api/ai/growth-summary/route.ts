import { NextResponse } from "next/server";
import { callStructuredAI } from "@/lib/ai";
import { findEmployeeById, listReviews } from "@/lib/db";
import { getSessionEmployee } from "@/lib/session";
import type { Review } from "@/lib/types";
import { isUuid } from "@/lib/validation";

interface GrowthSummaryResponse {
  summary: string;
  nextSteps: string[];
}

function buildDeterministicSummary(
  employeeName: string,
  reviews: Review[]
): GrowthSummaryResponse {
  if (reviews.length === 0) {
    return {
      summary: `No monthly check-ins are recorded yet for ${employeeName}.`,
      nextSteps: [
        "Complete your first monthly check-in to establish baseline scores across Output Quality, Attendance, and Teamwork.",
      ],
    };
  }

  const ordered = [...reviews].sort((a, b) => a.month.localeCompare(b.month));
  const latest = ordered[ordered.length - 1];
  const first = ordered[0];

  const avg = (r: Review) =>
    ((r.output_quality + r.attendance + r.teamwork) / 3).toFixed(1);

  const trendText =
    ordered.length > 1
      ? `Across ${ordered.length} recorded months, overall average moved from ${avg(
          first
        )} to ${avg(latest)}.`
      : `Latest check-in (${latest.month.slice(0, 7)}) averages ${avg(
          latest
        )} / 5.`;

  const dims = [
    { label: "Output Quality", score: latest.output_quality },
    { label: "Attendance", score: latest.attendance },
    { label: "Teamwork", score: latest.teamwork },
  ].sort((a, b) => a.score - b.score);

  const lowest = dims[0];
  const highest = dims[dims.length - 1];

  return {
    summary: `${trendText} ${highest.label} is your strongest dimension (${highest.score}/5), while ${lowest.label} (${lowest.score}/5) has the most room to grow.`,
    nextSteps: [
      `Prioritize one concrete habit next month to raise ${lowest.label} from ${lowest.score}/5.`,
      `Keep documenting wins from ${highest.label} ahead of your next monthly check-in.`,
      "Review manager notes from your last check-in and confirm expectations early in the month.",
    ],
  };
}

export async function POST(request: Request) {
  const user = await getSessionEmployee();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in to generate a growth summary." },
      { status: 401 }
    );
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      employeeId?: string;
    };

    if (user.role === "manager" && body.employeeId && !isUuid(body.employeeId)) {
      return NextResponse.json(
        { error: "Invalid employeeId." },
        { status: 400 }
      );
    }

    const targetEmployeeId =
      user.role === "manager" && body.employeeId
        ? body.employeeId
        : user.id;

    const employee = await findEmployeeById(targetEmployeeId);
    if (!employee) {
      return NextResponse.json(
        { error: "Employee not found." },
        { status: 404 }
      );
    }

    const reviews = await listReviews({ employeeId: employee.id });
    if (reviews.length === 0) {
      return NextResponse.json({
        ...buildDeterministicSummary(employee.name, reviews),
        provider: "fallback",
      });
    }

    const ordered = [...reviews].sort((a, b) => a.month.localeCompare(b.month));

    const systemPrompt = [
      "You are a career growth coach summarizing an employee's monthly check-in history at Crystal Group.",
      "STRICT RULES:",
      "1. Ground every observation strictly in the provided monthly scores and manager comments. Do not invent facts.",
      "2. Highlight clear score trends (improving, steady, or dipping) across Output Quality, Attendance, and Teamwork.",
      "3. Return valid JSON: {\"summary\": string (2-3 sentences), \"nextSteps\": string[] (2-3 concrete, specific actions)}.",
    ].join("\n");

    const userPrompt = JSON.stringify({
      employee: `${employee.name} (${employee.title})`,
      history: ordered.map((r) => ({
        month: r.month.slice(0, 7),
        output_quality: r.output_quality,
        attendance: r.attendance,
        teamwork: r.teamwork,
        comment: r.comment,
      })),
    });

    const result = await callStructuredAI<GrowthSummaryResponse>(
      systemPrompt,
      userPrompt,
      () => buildDeterministicSummary(employee.name, ordered)
    );

    return NextResponse.json({
      summary: result.data.summary,
      nextSteps: Array.isArray(result.data.nextSteps)
        ? result.data.nextSteps.slice(0, 3)
        : [],
      provider: result.provider,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to generate growth summary." },
      { status: 500 }
    );
  }
}
