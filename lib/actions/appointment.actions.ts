"use server";

import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { ID, Query } from "node-appwrite";

import { Appointment } from "@/types/appwrite.types";

import {
  APPOINTMENT_COLLECTION_ID,
  DATABASE_ID,
  databases,
  messaging,
} from "../appwrite.config";
import { formatDateTime, parseStringify } from "../utils";
import { getPatient } from "./patient.actions";

const APPOINTMENT_CACHE_TAG = "appwrite-appointments";
const PATIENT_CACHE_TAG = "appwrite-patients";

const normalizeRelationshipValue = (value: unknown): string => {
  if (Array.isArray(value)) return normalizeRelationshipValue(value[0]);
  if (value && typeof value === "object" && "$id" in value) {
    return (value as { $id: string }).$id;
  }
  return value as string;
};

const buildCreateAppointmentPayload = (appointment: any) => ({
  userId: normalizeRelationshipValue(appointment.userId),
  patient: normalizeRelationshipValue(
    appointment.patientId ?? appointment.patient
  ),
  primaryPhysician: normalizeRelationshipValue(appointment.primaryPhysician),
  schedule:
    appointment.schedule instanceof Date
      ? appointment.schedule.toISOString()
      : appointment.schedule,
  reason: appointment.reason ?? "",
  note: appointment.note ?? "",
  status: appointment.status,
  cancellationReason: appointment.cancellationReason ?? "",
});

const buildUpdateAppointmentPayload = (appointment: any) => ({
  patient: normalizeRelationshipValue(
    appointment.patient ?? appointment.patientId
  ),
  primaryPhysician: normalizeRelationshipValue(appointment.primaryPhysician),
  schedule:
    appointment.schedule instanceof Date
      ? appointment.schedule.toISOString()
      : appointment.schedule,
  status: appointment.status,
  cancellationReason: appointment.cancellationReason ?? "",
});

//  CREATE APPOINTMENT
export const createAppointment = async (
  appointment: CreateAppointmentParams
) => {
  try {
    console.log("Appointment object:", appointment);

    const payload = buildCreateAppointmentPayload(appointment);
    console.log("createAppointment payload:", payload);

    const newAppointment = await databases.createDocument(
      DATABASE_ID!,
      APPOINTMENT_COLLECTION_ID!,
      ID.unique(),
      payload
    );

    revalidateTag(APPOINTMENT_CACHE_TAG);
    revalidatePath("/admin");
    return JSON.parse(JSON.stringify(newAppointment));
  } catch (error) {
    console.error("An error occurred while creating a new appointment:", error);
  }
};

//  GET RECENT APPOINTMENTS
export const getRecentAppointmentList = unstable_cache(
  async () => {
    try {
      const appointments = await databases.listDocuments(
        DATABASE_ID!,
        APPOINTMENT_COLLECTION_ID!,
        [Query.orderDesc("$createdAt")]
      );

      const uniqueUserIds: string[] = [];
      for (const appointment of appointments.documents as any[]) {
        const userId = appointment.userId;
        if (userId && !uniqueUserIds.includes(userId)) {
          uniqueUserIds.push(userId);
        }
      }

      const patientEntries = await Promise.all(
        uniqueUserIds.map(async (userId) => {
          const patient = await getPatient(userId);
          return [userId, patient] as const;
        })
      );

      const patientsByUserId = new Map(patientEntries);

      // Populate patient data
      const populatedDocuments = appointments.documents.map(
        (appointment: any) => {
          const patient = appointment.userId
            ? patientsByUserId.get(appointment.userId)
            : null;

          return {
            ...appointment,
            // Normalize the patient relationship field so it's never an array
            patient: patient ?? appointment.patient ?? null,
          };
        }
      );

      // Count stats
      const initialCounts = {
        scheduledCount: 0,
        pendingCount: 0,
        cancelledCount: 0,
      };

      const counts = (
        appointments.documents as unknown as Appointment[]
      ).reduce((acc, appointment) => {
        switch (appointment.status) {
          case "scheduled":
            acc.scheduledCount++;
            break;
          case "pending":
            acc.pendingCount++;
            break;
          case "cancelled":
            acc.cancelledCount++;
            break;
        }
        return acc;
      }, initialCounts);

      const data = {
        totalCount: appointments.total,
        ...counts,
        documents: populatedDocuments,
      };

      return JSON.parse(JSON.stringify(data));
    } catch (error) {
      console.error(
        "An error occurred while retrieving the recent appointments:",
        error
      );
    }
  },
  ["recent-appointments"],
  {
    revalidate: 30,
    tags: [APPOINTMENT_CACHE_TAG, PATIENT_CACHE_TAG],
  }
);

//  SEND SMS NOTIFICATION
export const sendSMSNotification = async (userId: string, content: string) => {
  try {
    const message = await messaging.createSms(
      ID.unique(),
      content,
      [],
      [userId]
    );
    return parseStringify(message);
  } catch (error) {
    console.error("An error occurred while sending sms:", error);
  }
};

//  UPDATE APPOINTMENT
export const updateAppointment = async ({
  appointmentId,
  userId,
  timeZone,
  appointment,
  type,
}: UpdateAppointmentParams) => {
  try {
    if (!appointmentId) {
      throw new Error("appointmentId is required for updateAppointment");
    }

    const payload = buildUpdateAppointmentPayload(appointment);

    console.log("=== updateAppointment payload ===");
    Object.entries(payload).forEach(([k, v]) => {
      console.log(
        `  ${k}: type=${typeof v}, isArray=${Array.isArray(v)}, value=${JSON.stringify(v)}`
      );
    });

    const updatedAppointment = await databases.updateDocument(
      DATABASE_ID!,
      APPOINTMENT_COLLECTION_ID!,
      appointmentId,
      payload
    );

    if (!updatedAppointment) throw Error;

    const smsMessage = `Greetings from CarePulse. ${
      type === "schedule"
        ? `Your appointment is confirmed for ${formatDateTime(appointment.schedule!, timeZone).dateTime} with Dr. ${appointment.primaryPhysician}`
        : `We regret to inform that your appointment for ${formatDateTime(appointment.schedule!, timeZone).dateTime} is cancelled. Reason: ${appointment.cancellationReason}`
    }.`;

    await sendSMSNotification(userId, smsMessage);

    revalidateTag(APPOINTMENT_CACHE_TAG);
    revalidatePath("/admin");
    return parseStringify(updatedAppointment);
  } catch (error) {
    console.error("An error occurred while scheduling an appointment:", error);
  }
};

// GET single APPOINTMENT
export const getAppointment = async (appointmentId: string) => {
  try {
    const appointment = await databases.getDocument(
      DATABASE_ID!,
      APPOINTMENT_COLLECTION_ID!,
      appointmentId
    );

    return parseStringify(appointment);
  } catch (error) {
    console.error(
      "An error occurred while retrieving the existing patient:",
      error
    );
  }
};
