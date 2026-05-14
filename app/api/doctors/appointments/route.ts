import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

import {
  createDoctorScheduledAppointment,
  getDoctorById,
} from "@/lib/actions/doctor.actions";

export async function POST(req: NextRequest) {
  try {
    const cookieStore = cookies();
    const doctorId = cookieStore.get("doctorId")?.value;

    if (!doctorId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const doctor = await getDoctorById(doctorId);
    if (!doctor) {
      return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
    }

    const body = await req.json();
    const { patientId, userId, schedule, reason, note } = body;

    if (!patientId || !userId || !schedule) {
      return NextResponse.json(
        { error: "patientId, userId, and schedule are required" },
        { status: 400 }
      );
    }

    const appointment = await createDoctorScheduledAppointment({
      doctorName: doctor.name,
      patientId,
      userId,
      schedule,
      reason,
      note,
    });

    return NextResponse.json({ appointment });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to schedule appointment" },
      { status: 400 }
    );
  }
}
