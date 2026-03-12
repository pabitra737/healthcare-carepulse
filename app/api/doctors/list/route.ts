import { NextResponse } from "next/server";
import { getDoctors } from "@/lib/actions/doctor.actions";

export async function GET() {
  try {
    const doctors = await getDoctors();
    return NextResponse.json({ doctors });
  } catch (error) {
    console.error("Failed to fetch doctors:", error);
    return NextResponse.json({ doctors: [] }, { status: 500 });
  }
}
