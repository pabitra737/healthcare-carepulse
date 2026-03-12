import {
  getDoctorById,
  getDoctorAppointments,
} from "@/lib/actions/doctor.actions";
import { formatDateTime } from "@/lib/utils";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

export default async function DoctorDashboard({
  params,
}: {
  params: { doctorId: string };
}) {
  const cookieStore = cookies();
  const doctorCookieId = cookieStore.get("doctorId")?.value;

  if (!doctorCookieId || doctorCookieId !== params.doctorId) {
    redirect("/doctors/login");
  }

  const doctor = await getDoctorById(params.doctorId);
  const appointments = await getDoctorAppointments(doctor.name);

  const scheduled = appointments.filter(
    (a) => "status" in a && a.status === "scheduled"
  );
  const pending = appointments.filter(
    (a) => "status" in a && a.status === "pending"
  );
  const cancelled = appointments.filter(
    (a) => "status" in a && a.status === "cancelled"
  );

  return (
    <div className="mx-auto flex max-w-7xl flex-col p-6 gap-6">
      <header className="flex items-center justify-between">
        <Image
          src="/assets/icons/logo-full.svg"
          height={1000}
          width={1000}
          alt="logo"
          className="h-10 w-fit"
        />
        <div className="flex items-center gap-4">
          <Image
            src={doctor.image}
            alt={doctor.name}
            width={40}
            height={40}
            className="rounded-full size-10 object-cover"
          />
          <p className="text-white">Dr. {doctor.name}</p>
          <form action="/api/doctors/logout" method="POST">
            <button
              type="submit"
              className="text-red-400 text-sm hover:text-red-300"
            >
              Logout
            </button>
          </form>
        </div>
      </header>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          {
            label: "Scheduled",
            count: scheduled.length,
            color: "text-green-500",
          },
          { label: "Pending", count: pending.length, color: "text-yellow-500" },
          {
            label: "Cancelled",
            count: cancelled.length,
            color: "text-red-500",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-dark-400 rounded-lg p-4 text-center"
          >
            <p className={`text-3xl font-bold ${stat.color}`}>{stat.count}</p>
            <p className="text-dark-700 text-sm">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Appointments List */}
      <div className="bg-dark-400 rounded-lg p-6">
        <h2 className="text-white text-xl font-semibold mb-4">
          My Appointments
        </h2>

        {appointments.length === 0 ? (
          <p className="text-dark-700">No appointments found.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {appointments.map((apt) => (
              <div
                key={apt.$id}
                className="flex items-center justify-between bg-dark-300 p-4 rounded-lg"
              >
                <div>
                  <p className="text-white font-medium">
                    {apt.patientName || "Unknown Patient"}
                  </p>
                  <p className="text-dark-700 text-sm">
                    {formatDateTime(apt.$createdAt).dateTime}
                  </p>
                  <p
                    className={`text-sm mt-1 ${
                      "status" in apt && apt.status === "scheduled"
                        ? "text-green-500"
                        : "status" in apt && apt.status === "pending"
                          ? "text-yellow-500"
                          : "text-red-500"
                    }`}
                  >
                    {"status" in apt && (apt.status as string)}
                  </p>
                </div>

                {"status" in apt &&
                  apt.status === "scheduled" &&
                  "patientId" in apt && (
                    <Link
                      href={`/patients/${apt.patientId}/appointments/${apt.$id}/call`}
                      className="shad-primary-btn px-4 py-2 text-sm"
                    >
                      Join Call
                    </Link>
                  )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
