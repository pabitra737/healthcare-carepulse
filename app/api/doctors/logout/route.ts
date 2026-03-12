import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST() {
  cookies().delete("doctorId");
  return NextResponse.json({ success: true });
}
