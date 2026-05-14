import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

import {
  getDoctorById,
  upsertDoctorPrescription,
} from "@/lib/actions/doctor.actions";

export async function POST(req: NextRequest) {
  try {
    const doctorId = cookies().get("doctorId")?.value;
    if (!doctorId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const doctor = await getDoctorById(doctorId);
    if (!doctor) {
      return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
    }

    const data = await req.json();
    const { appointmentId, diagnosis, medicines } = data;

    if (!appointmentId || !diagnosis || !Array.isArray(medicines)) {
      return NextResponse.json(
        { error: "appointmentId, diagnosis, and medicines are required" },
        { status: 400 }
      );
    }

    const appointment = await upsertDoctorPrescription({
      doctorName: doctor.name,
      appointmentId,
      diagnosis,
      medicines,
    });

    return NextResponse.json({
      success: true,
      appointmentId: appointment.$id,
      prescriptionLink: appointment.prescriptionLink ?? null,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to save prescription" },
      { status: 400 }
    );
  }
}
