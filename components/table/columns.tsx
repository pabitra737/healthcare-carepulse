"use client";

import { ColumnDef } from "@tanstack/react-table";
import Image from "next/image";
import Link from "next/link";

import { Doctors } from "@/constants";
import { formatDateTime } from "@/lib/utils";
import { Appointment } from "@/types/appwrite.types";

import { AppointmentModal } from "../AppointmentModal";
import { StatusBadge } from "../StatusBadge";

export const columns: ColumnDef<Appointment>[] = [
  {
    header: "#",
    cell: ({ row }) => {
      return <p className="text-14-medium ">{row.index + 1}</p>;
    },
  },
  {
    accessorKey: "patient",
    header: "Patient",
    cell: ({ row }) => {
      const appointment = row.original;
      return (
        <p className="text-14-medium ">
          {appointment.patient?.name || "Unknown Patient"}
        </p>
      );
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const appointment = row.original;
      return (
        <div className="min-w-[115px]">
          <StatusBadge status={appointment.status} />
        </div>
      );
    },
  },
  {
    accessorKey: "schedule",
    header: "Appointment",
    cell: ({ row }) => {
      const appointment = row.original;
      return (
        <p className="text-14-regular min-w-[100px]">
          {formatDateTime(appointment.schedule).dateTime}
        </p>
      );
    },
  },
  {
    accessorKey: "primaryPhysician",
    header: "Doctor",
    cell: ({ row }) => {
      const appointment = row.original;

      return (
        <div className="flex items-center gap-3">
          {/* fallback - no image */}
          <div className="size-8 rounded-full bg-dark-500 flex items-center justify-center">
            <span className="text-xs text-white">
              {appointment.primaryPhysician?.charAt(0)}
            </span>
          </div>
          <p className="whitespace-nowrap">
            Dr. {appointment.primaryPhysician}
          </p>
        </div>
      );
    },
  },

  // Video Call column
  {
    id: "videoCall",
    header: "Video Call",
    cell: ({ row }) => {
      const appointment = row.original;
      const userId = appointment.patient?.$id || appointment.userId;

      // Only show for scheduled appointments
      if (appointment.status !== "scheduled") return null;

      return (
        <Link
          href={`/patients/${userId}/appointments/${appointment.$id}/call`}
          className="rounded-md bg-green-500 px-3 py-1 text-sm font-medium text-white hover:bg-green-600"
        >
          Join Call
        </Link>
      );
    },
  },

  {
    id: "actions",
    header: () => <div className="pl-4">Actions</div>,
    cell: ({ row }) => {
      const appointment = row.original;

      // Guard against missing patient data
      //if (!appointment.patient) return null;

      return (
        <div className="flex gap-1">
          <AppointmentModal
            patientId={appointment.patient?.$id || appointment.userId}
            userId={appointment.userId}
            appointment={appointment}
            type="schedule"
            title="Schedule Appointment"
            description="Please confirm the following details to schedule."
          />
          <AppointmentModal
            patientId={appointment.patient?.$id || appointment.userId}
            userId={appointment.userId}
            appointment={appointment}
            type="cancel"
            title="Cancel Appointment"
            description="Are you sure you want to cancel your appointment?"
          />
        </div>
      );
    },
  },
];
