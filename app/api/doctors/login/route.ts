import { NextRequest, NextResponse } from "next/server";
import { getDoctorByEmail } from "@/lib/actions/doctor.actions";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    const doctor = await getDoctorByEmail(email);

    console.log("2. Doctor found:", doctor ? "YES" : "NO");
    console.log("3. Stored password:", doctor?.password);

    if (!doctor) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    const isValid = await bcrypt.compare(password, doctor.password);
    console.log("4. Password valid:", isValid);

    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    cookies().set("doctorId", doctor.$id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24,
      path: "/",
    });

    return NextResponse.json({ doctorId: doctor.$id });
  } catch (error) {
    console.error("Doctor login error:", error);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
