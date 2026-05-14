"use server";

import { revalidateTag, unstable_cache } from "next/cache";
import { databases } from "@/lib/appwrite.config";
import { ID, Query } from "node-appwrite";
import bcrypt from "bcryptjs";
import { getPatient } from "./patient.actions";
import { formatDateTime } from "../utils";
import { sendTwilioSMS } from "../twilio";

const DOCTOR_COLLECTION_ID = process.env.NEXT_PUBLIC_DOCTOR_COLLECTION_ID!;
const DATABASE_ID = process.env.DATABASE_ID!;
const APPOINTMENT_COLLECTION_ID = process.env.APPOINTMENT_COLLECTION_ID!;
const PATIENT_COLLECTION_ID = process.env.PATIENT_COLLECTION_ID!;

const DOCTOR_CACHE_TAG = "appwrite-doctors";
const APPOINTMENT_CACHE_TAG = "appwrite-appointments";
const PATIENT_CACHE_TAG = "appwrite-patients";

type DoctorDashboardAppointment = {
  $id: string;
  userId: string;
  patientId: string;
  patientName: string;
  schedule: string;
  status: Status;
  primaryPhysician: string;
  cancellationReason?: string | null;
  hasPrescription: boolean;
  prescriptionLink?: string | null;
};

const normalizeRelationshipValue = (value: unknown): string => {
  if (Array.isArray(value)) return normalizeRelationshipValue(value[0]);
  if (value && typeof value === "object" && "$id" in value) {
    return (value as { $id: string }).$id;
  }
  return (value as string) ?? "";
};

const assertDoctorOwnsAppointment = async (
  doctorName: string,
  appointmentId: string
) => {
  const appointment = await databases.getDocument(
    DATABASE_ID,
    APPOINTMENT_COLLECTION_ID,
    appointmentId
  );

  if (appointment.primaryPhysician !== doctorName) {
    throw new Error("You can only modify your own appointments.");
  }

  return appointment;
};

const assertNoDoubleBooking = async ({
  doctorName,
  schedule,
  ignoreAppointmentId,
}: {
  doctorName: string;
  schedule: string;
  ignoreAppointmentId?: string;
}) => {
  const queries = [
    Query.equal("primaryPhysician", doctorName),
    Query.equal("schedule", schedule),
  ];

  const result = await databases.listDocuments(
    DATABASE_ID,
    APPOINTMENT_COLLECTION_ID,
    queries
  );

  const conflicting = result.documents.find(
    (doc) => !ignoreAppointmentId || doc.$id !== ignoreAppointmentId
  );

  if (conflicting) {
    throw new Error(
      "This slot is already booked for you. Please select another time."
    );
  }
};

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

  revalidateTag(DOCTOR_CACHE_TAG);
  return doctor;
};

// Get doctor by email
export const getDoctorByEmail = unstable_cache(
  async (email: string) => {
    const result = await databases.listDocuments(
      DATABASE_ID,
      DOCTOR_COLLECTION_ID,
      [Query.equal("email", email)]
    );

    return result.documents[0] || null;
  },
  ["get-doctor-by-email"],
  {
    revalidate: 60,
    tags: [DOCTOR_CACHE_TAG],
  }
);

// Get doctor by ID
export const getDoctorById = unstable_cache(
  async (doctorId: string) => {
    return await databases.getDocument(
      DATABASE_ID,
      DOCTOR_COLLECTION_ID,
      doctorId
    );
  },
  ["get-doctor-by-id"],
  {
    revalidate: 60,
    tags: [DOCTOR_CACHE_TAG],
  }
);

//get doctors list
export const getDoctors = unstable_cache(
  async () => {
    const result = await databases.listDocuments(
      DATABASE_ID,
      DOCTOR_COLLECTION_ID
    );
    return result.documents;
  },
  ["get-doctors"],
  {
    revalidate: 60,
    tags: [DOCTOR_CACHE_TAG],
  }
);

// Get doctor by name
export const getDoctorByName = unstable_cache(
  async (name: string) => {
    const result = await databases.listDocuments(
      DATABASE_ID,
      DOCTOR_COLLECTION_ID,
      [Query.equal("name", name)]
    );
    return result.documents[0] || null;
  },
  ["get-doctor-by-name"],
  {
    revalidate: 60,
    tags: [DOCTOR_CACHE_TAG],
  }
);

// Get appointments for a doctor
export const getDoctorAppointments = unstable_cache(
  async (doctorName: string): Promise<DoctorDashboardAppointment[]> => {
    const result = await databases.listDocuments(
      DATABASE_ID,
      APPOINTMENT_COLLECTION_ID,
      [Query.equal("primaryPhysician", doctorName), Query.orderDesc("schedule")]
    );

    const uniqueUserIds: string[] = [];
    for (const appointment of result.documents as any[]) {
      const userId = appointment.userId;
      if (userId && !uniqueUserIds.includes(userId)) {
        uniqueUserIds.push(userId);
      }
    }

    const patientEntries = await Promise.all(
      uniqueUserIds.map(async (userId) => {
        const patient = await getPatient(userId);
        return [userId, patient?.name ?? "Unknown Patient"] as const;
      })
    );

    const patientNames = new Map(patientEntries);

    return result.documents.map((appointment) => {
      const patientId = normalizeRelationshipValue(appointment.patient);
      const userId = normalizeRelationshipValue(appointment.userId);
      const rawStatus = (appointment.status as Status) ?? "pending";
      const status =
        rawStatus === "completed" ||
        rawStatus === "scheduled" ||
        rawStatus === "cancelled"
          ? rawStatus
          : "pending";

      return {
        $id: appointment.$id,
        patientId,
        userId,
        schedule: appointment.schedule,
        primaryPhysician: appointment.primaryPhysician,
        status,
        cancellationReason: appointment.cancellationReason ?? null,
        hasPrescription: Boolean(appointment.hasPrescription),
        prescriptionLink: appointment.prescriptionLink ?? null,
        patientName: userId
          ? (patientNames.get(userId) ?? "Unknown Patient")
          : "Unknown Patient",
      };
    });
  },
  ["get-doctor-appointments"],
  {
    revalidate: 30,
    tags: [APPOINTMENT_CACHE_TAG, PATIENT_CACHE_TAG],
  }
);

export const getDoctorPatients = unstable_cache(
  async (doctorName: string) => {
    const result = await databases.listDocuments(
      DATABASE_ID,
      PATIENT_COLLECTION_ID,
      [Query.equal("primaryPhysician", doctorName), Query.orderAsc("name")]
    );

    return result.documents.map((patient) => ({
      $id: patient.$id,
      userId: patient.userId,
      name: patient.name,
      phone: patient.phone,
    }));
  },
  ["get-doctor-patients"],
  {
    revalidate: 30,
    tags: [PATIENT_CACHE_TAG],
  }
);

export const createDoctorScheduledAppointment = async ({
  doctorName,
  patientId,
  userId,
  schedule,
  reason,
  note,
}: {
  doctorName: string;
  patientId: string;
  userId: string;
  schedule: string;
  reason?: string;
  note?: string;
}) => {
  const patient = await databases.getDocument(
    DATABASE_ID,
    PATIENT_COLLECTION_ID,
    patientId
  );

  if (patient.primaryPhysician !== doctorName) {
    throw new Error(
      "You can only schedule appointments for your own patients."
    );
  }

  if (patient.userId !== userId) {
    throw new Error("Patient selection is invalid.");
  }

  await assertNoDoubleBooking({ doctorName, schedule });

  const appointment = await databases.createDocument(
    DATABASE_ID,
    APPOINTMENT_COLLECTION_ID,
    ID.unique(),
    {
      userId,
      patient: patientId,
      primaryPhysician: doctorName,
      schedule,
      reason: reason ?? "Doctor scheduled follow-up",
      note: note ?? "",
      status: "scheduled",
      cancellationReason: "",
      hasPrescription: false,
      prescriptionLink: "",
      prescriptionPayload: "",
    }
  );

  const message = `CarePulse: Your appointment with Dr. ${doctorName} is confirmed for ${formatDateTime(schedule).dateTime}.`;
  if (patient.phone) {
    await sendTwilioSMS(patient.phone, message);
  }

  revalidateTag(APPOINTMENT_CACHE_TAG);
  revalidateTag(PATIENT_CACHE_TAG);

  return appointment;
};

export const cancelDoctorAppointment = async ({
  doctorName,
  appointmentId,
  cancellationReason,
}: {
  doctorName: string;
  appointmentId: string;
  cancellationReason: string;
}) => {
  if (!cancellationReason?.trim()) {
    throw new Error("Cancellation reason is required.");
  }

  const current = await assertDoctorOwnsAppointment(doctorName, appointmentId);

  const updated = await databases.updateDocument(
    DATABASE_ID,
    APPOINTMENT_COLLECTION_ID,
    appointmentId,
    {
      status: "cancelled",
      cancellationReason,
    }
  );

  const patient = await getPatient(normalizeRelationshipValue(current.userId));
  if (patient?.phone) {
    const message = `CarePulse: Your appointment on ${formatDateTime(current.schedule).dateTime} has been cancelled. Reason: ${cancellationReason}`;
    await sendTwilioSMS(patient.phone, message);
  }

  revalidateTag(APPOINTMENT_CACHE_TAG);
  return updated;
};

export const completeDoctorAppointment = async ({
  doctorName,
  appointmentId,
}: {
  doctorName: string;
  appointmentId: string;
}) => {
  await assertDoctorOwnsAppointment(doctorName, appointmentId);

  const updated = await databases.updateDocument(
    DATABASE_ID,
    APPOINTMENT_COLLECTION_ID,
    appointmentId,
    {
      status: "completed",
    }
  );

  revalidateTag(APPOINTMENT_CACHE_TAG);
  return updated;
};

export const upsertDoctorPrescription = async ({
  doctorName,
  appointmentId,
  diagnosis,
  medicines,
}: {
  doctorName: string;
  appointmentId: string;
  diagnosis: string;
  medicines: Array<{ name: string; dosage: string }>;
}) => {
  const current = await assertDoctorOwnsAppointment(doctorName, appointmentId);
  const userId = normalizeRelationshipValue(current.userId);

  const payload = JSON.stringify({
    diagnosis,
    medicines,
    updatedAt: new Date().toISOString(),
  });

  const prescriptionLink = `/prescriptions/create?appointmentId=${appointmentId}&doctorName=${encodeURIComponent(doctorName)}&mode=view`;

  // Primary fields for new schema
  const primaryUpdate = {
    hasPrescription: true,
    prescriptionLink,
    prescriptionPayload: payload,
    status: "completed",
  };

  // Fallback fields for migration compatibility
  const fallbackUpdate = {
    status: "completed",
    note: `[PRESCRIPTION] ${payload}`,
  };

  let updated;
  try {
    // Try updating with new prescription-specific fields
    updated = await databases.updateDocument(
      DATABASE_ID,
      APPOINTMENT_COLLECTION_ID,
      appointmentId,
      primaryUpdate
    );
  } catch (primaryError: any) {
    // If primary fields don't exist, use fallback (store in note)
    try {
      updated = await databases.updateDocument(
        DATABASE_ID,
        APPOINTMENT_COLLECTION_ID,
        appointmentId,
        fallbackUpdate
      );
    } catch (fallbackError) {
      // Log but don't fail - at least the status is updated
      console.warn(
        "Prescription storage: both primary and fallback methods failed",
        primaryError,
        fallbackError
      );
      throw new Error(
        "Failed to store prescription data. Please contact support."
      );
    }
  }

  const patient = await getPatient(userId);
  if (patient?.phone) {
    const message = `CarePulse: Your prescription is ready. View it here: ${prescriptionLink}`;
    await sendTwilioSMS(patient.phone, message);
  }

  revalidateTag(APPOINTMENT_CACHE_TAG);
  return updated;
};
