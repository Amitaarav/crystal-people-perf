import { NextResponse } from "next/server";
import {
  createReview,
  DuplicateReviewError,
  getStorageMode,
  listReviews,
} from "@/lib/db";
import { getSessionEmployee } from "@/lib/session";
import { isUuid, isValidScore } from "@/lib/validation";

function normalizeMonth(month: string): string | null {
  const trimmed = month.trim();
  if (/^\d{4}-\d{2}$/.test(trimmed)) {
    return `${trimmed}-01`;
  }
  if (/^\d{4}-\d{2}-01$/.test(trimmed)) {
    return trimmed;
  }
  return null;
}

export async function GET(request: Request) {
  try {
    const user = await getSessionEmployee();
    if (!user) {
      return NextResponse.json(
        { error: "Sign in to view performance reviews." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const requestedEmployeeId = searchParams.get("employeeId") ?? undefined;
    const monthParam = searchParams.get("month") ?? undefined;

    // Employees may only view their own reviews; managers can view all or filter.
    if (user.role === "manager" && requestedEmployeeId && !isUuid(requestedEmployeeId)) {
      return NextResponse.json(
        { error: "Invalid employeeId filter." },
        { status: 400 }
      );
    }

    const employeeId =
      user.role === "manager" ? requestedEmployeeId : user.id;

    const reviews = await listReviews({
      employeeId,
      month: monthParam ? normalizeMonth(monthParam) ?? undefined : undefined,
    });

    return NextResponse.json({
      reviews,
      storageMode: getStorageMode(),
    });
  } catch (error) {
    console.error("Failed to load reviews:", error);
    return NextResponse.json(
      { error: "Failed to load reviews." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getSessionEmployee();
    if (!user) {
      return NextResponse.json(
        { error: "Sign in to submit a review." },
        { status: 401 }
      );
    }
    if (user.role !== "manager") {
      return NextResponse.json(
        { error: "Only managers can submit monthly reviews." },
        { status: 403 }
      );
    }

    const body = (await request.json()) as {
      employee_id?: string;
      month?: string;
      output_quality?: number;
      attendance?: number;
      teamwork?: number;
      comment?: string;
      ai_assisted?: boolean;
    };

    const employeeId = body.employee_id?.trim();
    const month = body.month ? normalizeMonth(body.month) : null;
    const comment = body.comment?.trim() ?? "";

    if (!employeeId || !isUuid(employeeId)) {
      return NextResponse.json(
        { error: "Select a valid employee to review." },
        { status: 400 }
      );
    }
    if (!month) {
      return NextResponse.json(
        { error: "Select a valid review month (YYYY-MM)." },
        { status: 400 }
      );
    }
    if (
      !isValidScore(body.output_quality) ||
      !isValidScore(body.attendance) ||
      !isValidScore(body.teamwork)
    ) {
      return NextResponse.json(
        { error: "All three scores must be whole numbers from 1 to 5." },
        { status: 400 }
      );
    }
    if (comment.length < 12 || comment.length > 2000) {
      return NextResponse.json(
        {
          error:
            "Written feedback must be between 12 and 2,000 characters.",
        },
        { status: 400 }
      );
    }

    const review = await createReview({
      employee_id: employeeId,
      reviewer_id: user.id,
      month,
      output_quality: body.output_quality,
      attendance: body.attendance,
      teamwork: body.teamwork,
      comment,
      ai_assisted: Boolean(body.ai_assisted),
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    if (error instanceof DuplicateReviewError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    console.error("Failed to save review:", error);
    return NextResponse.json(
      { error: "Failed to save review." },
      { status: 500 }
    );
  }
}
