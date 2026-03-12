import * as sdk from "node-appwrite";
import { InputFile } from "node-appwrite/file";
import { NextRequest, NextResponse } from "next/server";
import { createDoctor, getDoctorByEmail } from "@/lib/actions/doctor.actions";
import { storage } from "@/lib/appwrite.config";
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
        const buffer = Buffer.from(arrayBuffer);

        // Check which InputFile method is available
        let inputFile;

        if (InputFile.fromBuffer) {
          // newer versions
          inputFile = InputFile.fromBuffer(buffer, imageFile.name);
        } else if (InputFile.fromBlob) {
          // some versions use fromBlob
          const blob = new Blob([buffer], { type: imageFile.type });
          inputFile = InputFile.fromBlob(blob, imageFile.name);
        } else if (InputFile.fromPath) {
          // older versions use fromPath
          const { writeFile, unlink } = await import("fs/promises");
          const { join } = await import("path");
          const { tmpdir } = await import("os");
          const tempPath = join(tmpdir(), imageFile.name);
          await writeFile(tempPath, buffer);
          inputFile = sdk.InputFile.fromPath(tempPath, imageFile.name);

          const uploadedFile = await storage.createFile(
            process.env.NEXT_PUBLIC_BUCKET_ID!,
            ID.unique(),
            inputFile
          );
          await unlink(tempPath);

          imageUrl =
            process.env.NEXT_PUBLIC_ENDPOINT +
            "/storage/buckets/" +
            process.env.NEXT_PUBLIC_BUCKET_ID +
            "/files/" +
            uploadedFile.$id +
            "/view?project=" +
            process.env.PROJECT_ID;

          console.log("Uploaded via fromPath:", imageUrl);

          const doctor = await createDoctor({
            name,
            email,
            password,
            specialty,
            image: imageUrl,
          });
          return NextResponse.json({ doctorId: doctor.$id, name: doctor.name });
        }

        if (inputFile) {
          const uploadedFile = await storage.createFile(
            process.env.NEXT_PUBLIC_BUCKET_ID!,
            ID.unique(),
            inputFile
          );

          imageUrl =
            process.env.NEXT_PUBLIC_ENDPOINT +
            "/storage/buckets/" +
            process.env.NEXT_PUBLIC_BUCKET_ID +
            "/files/" +
            uploadedFile.$id +
            "/view?project=" +
            process.env.PROJECT_ID;

          console.log("Uploaded via fromPath:", imageUrl);
        }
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
