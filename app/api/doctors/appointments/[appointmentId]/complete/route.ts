import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import {
  completeDoctorAppointment,
  getDoctorById,
} from "@/lib/actions/doctor.actions";

export async function PATCH(
  _: Request,
  { params }: { params: { appointmentId: string } }
) {
  try {
    const doctorId = cookies().get("doctorId")?.value;
    if (!doctorId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const doctor = await getDoctorById(doctorId);
    if (!doctor) {
      return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
    }

    const appointment = await completeDoctorAppointment({
      doctorName: doctor.name,
      appointmentId: params.appointmentId,
    });

    return NextResponse.json({ appointment });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to complete appointment" },
      { status: 400 }
    );
  }
}
