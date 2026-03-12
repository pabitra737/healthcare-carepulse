"use server";

import { databases } from "@/lib/appwrite.config";
import { Query } from "node-appwrite";
import bcrypt from "bcryptjs";
import { unstable_noStore as noStore } from "next/cache";

const DOCTOR_COLLECTION_ID = process.env.NEXT_PUBLIC_DOCTOR_COLLECTION_ID!;
const DATABASE_ID = process.env.DATABASE_ID!;

// Create a new doctor
export const createDoctor = async ({
  name,
  email,
  password,
  image,
  specialty,
}: {
  name: string;
  email: string;
  password: string;
  image: string;
  specialty: string;
}) => {
  const hashedPassword = await bcrypt.hash(password, 10);

  const doctor = await databases.createDocument(
    DATABASE_ID,
    DOCTOR_COLLECTION_ID,
    "unique()",
    { name, email, password: hashedPassword, image, specialty }
  );

  return doctor;
};

// Get doctor by email
export const getDoctorByEmail = async (email: string) => {
  const result = await databases.listDocuments(
    DATABASE_ID,
    DOCTOR_COLLECTION_ID,
    [Query.equal("email", email)]
  );

  return result.documents[0] || null;
};

// Get doctor by ID
export const getDoctorById = async (doctorId: string) => {
  return await databases.getDocument(
    DATABASE_ID,
    DOCTOR_COLLECTION_ID,
    doctorId
  );
};

//get doctors list
export const getDoctors = async () => {
  noStore(); // Ensure we always fetch fresh data and never cache
  const result = await databases.listDocuments(
    DATABASE_ID,
    DOCTOR_COLLECTION_ID
  );
  return result.documents;
};

// Get doctor by name
export const getDoctorByName = async (name: string) => {
  const result = await databases.listDocuments(
    DATABASE_ID,
    DOCTOR_COLLECTION_ID,
    [Query.equal("name", name)]
  );
  return result.documents[0] || null;
};

// Get appointments for a doctor
export const getDoctorAppointments = async (doctorName: string) => {
  const result = await databases.listDocuments(
    DATABASE_ID,
    process.env.APPOINTMENT_COLLECTION_ID!,
    [Query.equal("primaryPhysician", doctorName)]
  );

  // ✅ Fetch patient name for each appointment
  const appointments = await Promise.all(
    result.documents.map(async (apt) => {
      let patientName = "Unknown Patient";

      try {
        if (apt.userId) {
          const patientResult = await databases.listDocuments(
            DATABASE_ID,
            process.env.PATIENT_COLLECTION_ID!,
            [Query.equal("userId", apt.userId)]
          );
          if (patientResult.documents[0]) {
            patientName = patientResult.documents[0].name;
          }
        }
      } catch (e) {
        console.error("Could not fetch patient name:", e);
      }

      return { ...apt, patientName };
    })
  );

  return appointments;
};
