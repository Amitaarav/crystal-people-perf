import { NextResponse } from "next/server";
import { getStorageMode, listEmployees } from "@/lib/db";

export async function GET() {
  try {
    const employees = await listEmployees();
    return NextResponse.json({
      employees,
      storageMode: getStorageMode(),
    });
  } catch (error) {
    console.error("Failed to load employees:", error);
    return NextResponse.json(
      { error: "Failed to load employees." },
      { status: 500 }
    );
  }
}
