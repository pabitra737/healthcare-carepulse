import { NextResponse } from "next/server";

export async function PATCH(req: Request) {
  const { appointmentId } = await req.json();

  // update DB
  console.log("Mark completed:", appointmentId);

  return NextResponse.json({ success: true });
}
