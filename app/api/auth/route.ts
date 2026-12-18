import { NextResponse } from "next/server";
import { findEmployeeById, getStorageMode } from "@/lib/db";
import {
  encodeSessionToken,
  getSessionEmployee,
  SESSION_COOKIE_NAME,
} from "@/lib/session";
import { isUuid } from "@/lib/validation";

export async function GET() {
  const user = await getSessionEmployee();
  return NextResponse.json({
    user,
    storageMode: getStorageMode(),
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { employeeId?: string };
    const employeeId = body.employeeId?.trim();
    if (!employeeId || !isUuid(employeeId)) {
      return NextResponse.json(
        { error: "Select a valid team member to sign in." },
        { status: 400 }
      );
    }

    const employee = await findEmployeeById(employeeId);
    if (!employee) {
      return NextResponse.json(
        { error: "Selected team member was not found." },
        { status: 404 }
      );
    }

    const response = NextResponse.json({
      user: employee,
      storageMode: getStorageMode(),
    });

    response.cookies.set(SESSION_COOKIE_NAME, encodeSessionToken(employee.id), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(SESSION_COOKIE_NAME);
  return response;
}
