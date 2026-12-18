import { NextResponse } from "next/server";
import { callStructuredAI } from "@/lib/ai";
import { getSessionEmployee } from "@/lib/session";
import { isValidScore } from "@/lib/validation";

interface DraftReviewPayload {
  employeeName?: string;
  employeeTitle?: string;
  outputQuality?: number;
  attendance?: number;
  teamwork?: number;
  bulletNotes?: string;
  pastComments?: string[];
}

interface DraftReviewResponse {
  draft: string;
  consistencyWarning: string | null;
}

function buildDeterministicDraft(input: {
  employeeName: string;
  outputQuality: number;
  attendance: number;
  teamwork: number;
  bulletNotes: string;
}): DraftReviewResponse {
  const lowDimensions: string[] = [];
  if (input.outputQuality <= 2) lowDimensions.push("Output Quality");
  if (input.attendance <= 2) lowDimensions.push("Attendance");
  if (input.teamwork <= 2) lowDimensions.push("Teamwork");

  const highDimensions: string[] = [];
  if (input.outputQuality >= 4) highDimensions.push("Output Quality");
  if (input.attendance >= 4) highDimensions.push("Attendance");
  if (input.teamwork >= 4) highDimensions.push("Teamwork");

  const cleanedNotes = input.bulletNotes
    .split(/\n|;/)
    .map((line) => line.replace(/^[-*•]\s*/, "").trim())
    .filter(Boolean);

  const notesSentence =
    cleanedNotes.length > 0
      ? `${cleanedNotes.join(". ")}.`
      : "Monthly check-in recorded across Output Quality, Attendance, and Teamwork.";

  const balanceSentence =
    lowDimensions.length > 0
      ? `Focus next month on improving ${lowDimensions.join(" and ")}, while maintaining ${
          highDimensions.length > 0
            ? `momentum in ${highDimensions.join(" and ")}`
            : "steady execution"
        }.`
      : highDimensions.length > 0
      ? `Strongest results this month were in ${highDimensions.join(" and ")}.`
      : "Performance remained steady across all three dimensions this month.";

  const lowerNotes = input.bulletNotes.toLowerCase();
  const hasMismatch =
    lowDimensions.length > 0 &&
    (lowerNotes.includes("great") ||
      lowerNotes.includes("excellent") ||
      lowerNotes.includes("perfect")) &&
    !lowerNotes.includes("miss") &&
    !lowerNotes.includes("late") &&
    !lowerNotes.includes("improve");

  return {
    draft: `${notesSentence} ${balanceSentence}`,
    consistencyWarning: hasMismatch
      ? `Low score recorded in ${lowDimensions.join(
          " & "
        )} — make sure your final comment names concrete expectations for that area.`
      : cleanedNotes.length === 0
      ? "Add 1–2 specific observations so the feedback is actionable rather than generic."
      : null,
  };
}

export async function POST(request: Request) {
  const user = await getSessionEmployee();
  if (!user || user.role !== "manager") {
    return NextResponse.json(
      { error: "Manager access is required to draft reviews." },
      { status: 403 }
    );
  }

  try {
    const body = (await request.json()) as DraftReviewPayload;
    const employeeName = (body.employeeName?.trim() || "Team member").slice(0, 120);
    const employeeTitle = (body.employeeTitle?.trim() || "Team Member").slice(0, 120);
    const outputQuality = Number(body.outputQuality ?? 3);
    const attendance = Number(body.attendance ?? 3);
    const teamwork = Number(body.teamwork ?? 3);
    const bulletNotes = (body.bulletNotes?.trim() ?? "").slice(0, 2000);
    const pastComments = Array.isArray(body.pastComments)
      ? body.pastComments
          .filter((c): c is string => typeof c === "string")
          .slice(0, 3)
          .map((c) => c.slice(0, 1000))
      : [];

    if (
      !isValidScore(outputQuality) ||
      !isValidScore(attendance) ||
      !isValidScore(teamwork)
    ) {
      return NextResponse.json(
        { error: "All three scores must be whole numbers from 1 to 5." },
        { status: 400 }
      );
    }

    if (!bulletNotes) {
      return NextResponse.json(
        { error: "Enter a few rough bullet notes first so the assistant stays grounded in your observations." },
        { status: 400 }
      );
    }

    const systemPrompt = [
      "You are an engineering and operations review assistant for Crystal Group.",
      "Draft a concise, specific, respectful 2-4 sentence monthly check-in comment.",
      "STRICT RULES:",
      "1. Use ONLY facts present in the manager's bullet notes and scores. NEVER invent projects, metrics, or events.",
      "2. Match tone to the 1-5 scores. Any score <= 2 MUST be addressed directly and constructively, never praised.",
      "3. Return valid JSON with exactly two keys: {\"draft\": string, \"consistencyWarning\": string | null}.",
      "4. Set consistencyWarning if the bullet notes contradict a low score or are too vague (e.g. 'good job'), otherwise null.",
    ].join("\n");

    const userPrompt = JSON.stringify({
      employee: `${employeeName} (${employeeTitle})`,
      scores: {
        output_quality: outputQuality,
        attendance,
        teamwork,
      },
      manager_bullet_notes: bulletNotes,
      recent_past_comments: pastComments,
    });

    const result = await callStructuredAI<DraftReviewResponse>(
      systemPrompt,
      userPrompt,
      () =>
        buildDeterministicDraft({
          employeeName,
          outputQuality,
          attendance,
          teamwork,
          bulletNotes,
        })
    );

    return NextResponse.json({
      draft: result.data.draft,
      consistencyWarning: result.data.consistencyWarning ?? null,
      provider: result.provider,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not draft review comment." },
      { status: 500 }
    );
  }
}
