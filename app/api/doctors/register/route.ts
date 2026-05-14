import { InputFile } from "node-appwrite/file";
import { NextRequest, NextResponse } from "next/server";
import { createDoctor, getDoctorByEmail } from "@/lib/actions/doctor.actions";
import {
  BUCKET_ID,
  ENDPOINT,
  PROJECT_ID,
  storage,
} from "@/lib/appwrite.config";
import { ID } from "node-appwrite";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();

    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const specialty = formData.get("specialty") as string;
    const imageFile = formData.get("image") as File | null;

    if (!name || !email || !password || !specialty) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    const existing = await getDoctorByEmail(email);
    if (existing) {
      return NextResponse.json(
        { error: "A doctor with this email already exists" },
        { status: 400 }
      );
    }

    let imageUrl = "/assets/images/dr-green.png";

    if (imageFile && imageFile.size > 0) {
      try {
        const arrayBuffer = await imageFile.arrayBuffer();
        const buffer = new Uint8Array(arrayBuffer);
        const inputFile = InputFile.fromBuffer(buffer, imageFile.name);

        const uploadedFile = await storage.createFile(
          BUCKET_ID!,
          ID.unique(),
          inputFile
        );

        imageUrl = `${ENDPOINT}/storage/buckets/${BUCKET_ID}/files/${uploadedFile.$id}/view?project=${PROJECT_ID}`;
      } catch (uploadError) {
        console.error("❌ Upload failed:", uploadError);
      }
    }

    const doctor = await createDoctor({
      name,
      email,
      password,
      specialty,
      image: imageUrl,
    });

    return NextResponse.json({ doctorId: doctor.$id, name: doctor.name });
  } catch (error) {
    console.error("Doctor registration error:", error);
    return NextResponse.json(
      { error: "Failed to create doctor account" },
      { status: 500 }
    );
  }
}
