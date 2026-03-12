export const revalidate = 0; // Disable caching for this page
import { getDoctors } from "@/lib/actions/doctor.actions";
import Link from "next/link";
import Image from "next/image";

export default async function AdminDoctorsPage() {
  const doctors = await getDoctors();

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
          <Link
            href="/admin"
            className="text-dark-700 hover:text-white text-sm"
          >
            ← Back to Admin
          </Link>
          <Link
            href="/admin/doctors/new"
            className="shad-primary-btn px-4 py-2 text-sm"
          >
            + Add Doctor
          </Link>
        </div>
      </header>

      <h1 className="header">Manage Doctors</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {doctors.length === 0 ? (
          <p className="text-dark-700">No doctors found. Add one!</p>
        ) : (
          doctors.map((doctor) => (
            <div
              key={doctor.$id}
              className="bg-dark-400 rounded-lg p-4 flex items-center gap-4"
            >
              <Image
                src={doctor.image || "/assets/images/dr-green.png"}
                alt={doctor.name}
                width={60}
                height={60}
                className="rounded-full size-14 object-cover"
              />
              <div>
                <p className="text-white font-medium">Dr. {doctor.name}</p>
                <p className="text-dark-700 text-sm">{doctor.specialty}</p>
                <p className="text-dark-700 text-sm">{doctor.email}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
