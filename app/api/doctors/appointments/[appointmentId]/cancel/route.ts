import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

import {
  cancelDoctorAppointment,
  getDoctorById,
} from "@/lib/actions/doctor.actions";

export async function PATCH(
  req: NextRequest,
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

    const { cancellationReason } = await req.json();

    const appointment = await cancelDoctorAppointment({
      doctorName: doctor.name,
      appointmentId: params.appointmentId,
      cancellationReason,
    });

    return NextResponse.json({ appointment });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to cancel appointment" },
      { status: 400 }
    );
  }
}
