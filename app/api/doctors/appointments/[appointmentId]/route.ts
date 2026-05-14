import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { getDoctorById } from "@/lib/actions/doctor.actions";
import { databases } from "@/lib/appwrite.config";

const DATABASE_ID = process.env.DATABASE_ID!;
const APPOINTMENT_COLLECTION_ID = process.env.APPOINTMENT_COLLECTION_ID!;

export async function GET(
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

    const appointment = await databases.getDocument(
      DATABASE_ID,
      APPOINTMENT_COLLECTION_ID,
      params.appointmentId
    );

    if (appointment.primaryPhysician !== doctor.name) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ appointment });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to load appointment" },
      { status: 400 }
    );
  }
}
