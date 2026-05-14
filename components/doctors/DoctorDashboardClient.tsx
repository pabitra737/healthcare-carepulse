"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { StatusBadge } from "@/components/StatusBadge";
import { formatDateTime } from "@/lib/utils";
import CancellationModal from "@/components/CancellationModal";

type DoctorPatientOption = {
  $id: string;
  userId: string;
  name: string;
};

type DoctorAppointmentRow = {
  $id: string;
  userId: string;
  patientId: string;
  patientName: string;
  schedule: string;
  status: Status;
  cancellationReason?: string | null;
  hasPrescription: boolean;
  prescriptionLink?: string | null;
};

type CancellationState = {
  isOpen: boolean;
  appointmentId: string;
  patientName: string;
};

export default function DoctorDashboardClient({
  doctorId,
  appointments,
  patients,
}: {
  doctorId: string;
  appointments: DoctorAppointmentRow[];
  patients: DoctorPatientOption[];
}) {
  const router = useRouter();
  const [loadingActionId, setLoadingActionId] = useState<string | null>(null);
  const [scheduleLoading, setScheduleLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const [cancellationModal, setCancellationModal] = useState<CancellationState>(
    {
      isOpen: false,
      appointmentId: "",
      patientName: "",
    }
  );
  const [scheduleForm, setScheduleForm] = useState({
    patientId: patients[0]?.$id ?? "",
    userId: patients[0]?.userId ?? "",
    schedule: "",
    reason: "",
    note: "",
  });

  const stats = useMemo(
    () => ({
      pending: appointments.filter((a) => a.status === "pending").length,
      scheduled: appointments.filter((a) => a.status === "scheduled").length,
      completed: appointments.filter((a) => a.status === "completed").length,
      cancelled: appointments.filter((a) => a.status === "cancelled").length,
    }),
    [appointments]
  );

  const runAction = async (actionId: string, runner: () => Promise<void>) => {
    setError("");
    setLoadingActionId(actionId);
    try {
      await runner();
      router.refresh();
    } catch (e: any) {
      setError(e?.message ?? "Something went wrong.");
    } finally {
      setLoadingActionId(null);
    }
  };

  const openCancellationModal = (
    appointmentId: string,
    patientName: string
  ) => {
    setCancellationModal({
      isOpen: true,
      appointmentId,
      patientName,
    });
  };

  const closeCancellationModal = () => {
    setCancellationModal({
      isOpen: false,
      appointmentId: "",
      patientName: "",
    });
  };

  const handleCancellationSubmit = async (
    appointmentId: string,
    reason: string
  ) => {
    await runAction(`cancel-${appointmentId}`, async () => {
      const res = await fetch(
        `/api/doctors/appointments/${appointmentId}/cancel`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ cancellationReason: reason }),
        }
      );

      const data = await res.json();
      if (!res.ok)
        throw new Error(data.error || "Failed to cancel appointment");
    });
  };

  const markCompleted = async (appointmentId: string) => {
    await runAction(`complete-${appointmentId}`, async () => {
      const res = await fetch(
        `/api/doctors/appointments/${appointmentId}/complete`,
        {
          method: "PATCH",
        }
      );
      const data = await res.json();
      if (!res.ok)
        throw new Error(data.error || "Failed to mark appointment complete");
    });
  };

  const submitSchedule = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (
      !scheduleForm.patientId ||
      !scheduleForm.userId ||
      !scheduleForm.schedule
    ) {
      setError("Patient and date/time are required.");
      return;
    }

    setScheduleLoading(true);
    try {
      const res = await fetch("/api/doctors/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: scheduleForm.patientId,
          userId: scheduleForm.userId,
          schedule: new Date(scheduleForm.schedule).toISOString(),
          reason: scheduleForm.reason,
          note: scheduleForm.note,
        }),
      });

      const data = await res.json();
      if (!res.ok)
        throw new Error(data.error || "Failed to schedule appointment");

      setScheduleForm((prev) => ({
        ...prev,
        schedule: "",
        reason: "",
        note: "",
      }));
      router.refresh();
    } catch (e: any) {
      setError(e?.message ?? "Failed to schedule appointment");
    } finally {
      setScheduleLoading(false);
    }
  };

  const onPatientChange = (patientId: string) => {
    const patient = patients.find((p) => p.$id === patientId);
    setScheduleForm((prev) => ({
      ...prev,
      patientId,
      userId: patient?.userId ?? "",
    }));
  };

  return (
    <div className="space-y-6">
      {error ? <p className="text-sm text-red-500">{error}</p> : null}

      <section className="rounded-xl bg-dark-400 p-4 sm:p-6">
        <h2 className="mb-4 text-lg font-semibold text-white">
          Schedule New Appointment
        </h2>

        {patients.length === 0 ? (
          <p className="text-dark-700">No patients assigned to you yet.</p>
        ) : (
          <form className="grid gap-4 md:grid-cols-2" onSubmit={submitSchedule}>
            <label className="space-y-1">
              <span className="text-sm text-dark-700">Patient</span>
              <select
                value={scheduleForm.patientId}
                onChange={(e) => onPatientChange(e.target.value)}
                className="shad-input w-full"
                required
              >
                {patients.map((patient) => (
                  <option key={patient.$id} value={patient.$id}>
                    {patient.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="text-sm text-dark-700">Date & Time</span>
              <input
                type="datetime-local"
                value={scheduleForm.schedule}
                onChange={(e) =>
                  setScheduleForm((prev) => ({
                    ...prev,
                    schedule: e.target.value,
                  }))
                }
                className="shad-input w-full"
                required
              />
            </label>

            <label className="space-y-1">
              <span className="text-sm text-dark-700">Reason</span>
              <input
                type="text"
                value={scheduleForm.reason}
                onChange={(e) =>
                  setScheduleForm((prev) => ({
                    ...prev,
                    reason: e.target.value,
                  }))
                }
                className="shad-input w-full"
                placeholder="Follow-up check"
              />
            </label>

            <label className="space-y-1">
              <span className="text-sm text-dark-700">Note</span>
              <input
                type="text"
                value={scheduleForm.note}
                onChange={(e) =>
                  setScheduleForm((prev) => ({ ...prev, note: e.target.value }))
                }
                className="shad-input w-full"
                placeholder="Optional"
              />
            </label>

            <button
              type="submit"
              disabled={scheduleLoading}
              className="shad-primary-btn md:col-span-2"
            >
              {scheduleLoading ? "Scheduling..." : "Schedule Appointment"}
            </button>
          </form>
        )}
      </section>

      <section className="rounded-xl bg-dark-400 p-4 sm:p-6">
        <h2 className="mb-4 text-lg font-semibold text-white">
          Appointment Summary
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg bg-dark-300 p-3">
            <p className="text-sm text-dark-700">Pending</p>
            <p className="text-xl font-semibold text-blue-400">
              {stats.pending}
            </p>
          </div>
          <div className="rounded-lg bg-dark-300 p-3">
            <p className="text-sm text-dark-700">Scheduled</p>
            <p className="text-xl font-semibold text-green-400">
              {stats.scheduled}
            </p>
          </div>
          <div className="rounded-lg bg-dark-300 p-3">
            <p className="text-sm text-dark-700">Completed</p>
            <p className="text-xl font-semibold text-emerald-400">
              {stats.completed}
            </p>
          </div>
          <div className="rounded-lg bg-dark-300 p-3">
            <p className="text-sm text-dark-700">Cancelled</p>
            <p className="text-xl font-semibold text-red-400">
              {stats.cancelled}
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-xl bg-dark-400 p-4 sm:p-6">
        <h2 className="mb-4 text-lg font-semibold text-white">
          My Appointments
        </h2>

        {appointments.length === 0 ? (
          <p className="text-dark-700">No appointments assigned yet.</p>
        ) : (
          <div className="space-y-3">
            {appointments.map((apt) => {
              const isPending = apt.status === "pending";
              const isScheduled = apt.status === "scheduled";
              const isCompleted = apt.status === "completed";

              return (
                <div
                  key={apt.$id}
                  className="rounded-lg border border-dark-500 bg-dark-300 p-4"
                >
                  <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
                    <div className="space-y-2">
                      <p className="text-base font-semibold text-white">
                        {apt.patientName}
                      </p>
                      <p className="text-sm text-dark-700">
                        {formatDateTime(apt.schedule).dateTime}
                      </p>
                      <StatusBadge status={apt.status} />
                      {apt.cancellationReason ? (
                        <p className="text-xs text-red-400">
                          Reason: {apt.cancellationReason}
                        </p>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {isScheduled ? (
                        <Link
                          href={`/patients/${apt.userId}/appointments/${apt.$id}/call`}
                          className="rounded-md bg-green-500 px-3 py-2 text-sm font-medium text-white hover:bg-green-600"
                        >
                          Join Call
                        </Link>
                      ) : null}

                      {isScheduled || isPending ? (
                        <button
                          onClick={() => markCompleted(apt.$id)}
                          disabled={loadingActionId === `complete-${apt.$id}`}
                          className="rounded-md bg-blue-500 px-3 py-2 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-60"
                        >
                          {loadingActionId === `complete-${apt.$id}`
                            ? "Updating..."
                            : "Mark Completed"}
                        </button>
                      ) : null}

                      {apt.hasPrescription ? (
                        <>
                          <Link
                            href={`/prescriptions/create?appointmentId=${apt.$id}&doctorId=${doctorId}&mode=view`}
                            className="rounded-md bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                          >
                            View Prescription
                          </Link>
                          <Link
                            href={`/prescriptions/create?appointmentId=${apt.$id}&doctorId=${doctorId}&mode=edit`}
                            className="rounded-md bg-yellow-600 px-3 py-2 text-sm font-medium text-white hover:bg-yellow-700"
                          >
                            Edit Prescription
                          </Link>
                        </>
                      ) : isCompleted ? (
                        <Link
                          href={`/prescriptions/create?appointmentId=${apt.$id}&doctorId=${doctorId}&mode=create`}
                          className="rounded-md bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                        >
                          Add Prescription
                        </Link>
                      ) : null}

                      {apt.status !== "cancelled" ? (
                        <button
                          onClick={() =>
                            openCancellationModal(apt.$id, apt.patientName)
                          }
                          disabled={loadingActionId === `cancel-${apt.$id}`}
                          className="rounded-md bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
                        >
                          {loadingActionId === `cancel-${apt.$id}`
                            ? "Cancelling..."
                            : "Cancel"}
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <CancellationModal
        isOpen={cancellationModal.isOpen}
        appointmentId={cancellationModal.appointmentId}
        patientName={cancellationModal.patientName}
        onSubmit={handleCancellationSubmit}
        onClose={closeCancellationModal}
      />
    </div>
  );
}
