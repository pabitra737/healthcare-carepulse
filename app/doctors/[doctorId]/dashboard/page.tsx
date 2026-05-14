import {
  getDoctorById,
  getDoctorAppointments,
  getDoctorPatients,
} from "@/lib/actions/doctor.actions";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Image from "next/image";
import DoctorDashboardClient from "@/components/doctors/DoctorDashboardClient";
import LogoutButton from "@/components/doctors/LogoutButton";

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
  const [appointments, patients] = await Promise.all([
    getDoctorAppointments(doctor.name),
    getDoctorPatients(doctor.name),
  ]);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 p-4 sm:p-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Image
          src="/assets/icons/logo-full.svg"
          height={1000}
          width={1000}
          alt="logo"
          className="h-10 w-fit"
          priority
        />
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <Image
            src={doctor.image}
            alt={doctor.name}
            width={40}
            height={40}
            className="rounded-full size-10 object-cover"
            sizes="40px"
          />
          <p className="text-white text-sm sm:text-base">Dr. {doctor.name}</p>
          <LogoutButton />
        </div>
      </header>

      <DoctorDashboardClient
        doctorId={params.doctorId}
        appointments={appointments}
        patients={patients}
      />
    </div>
  );
}
