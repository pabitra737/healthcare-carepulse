import Image from "next/image";
import Link from "next/link";

import { StatCard } from "@/components/StatCard";
import AdminLogoutButton from "@/components/admin/AdminLogoutButton";
import { columns } from "@/components/table/columns";
import { DataTable } from "@/components/table/DataTable";
import { getRecentAppointmentList } from "@/lib/actions/appointment.actions";

const AdminPage = async () => {
  const appointments = await getRecentAppointmentList();
  const safeAppointments = appointments ?? {
    scheduledCount: 0,
    pendingCount: 0,
    completedCount: 0,
    cancelledCount: 0,
    documents: [],
  };

  return (
    <div className="mx-auto flex max-w-7xl flex-col space-y-14">
      <header className="admin-header">
        <Link href="/" className="cursor-pointer">
          <Image
            src="/assets/icons/logo-full.svg"
            height={32}
            width={162}
            alt="logo"
            className="h-8 w-fit"
          />
        </Link>

        <div className="flex items-center gap-4">
          {" "}
          {/* wrap in div */}
          {/* Manage Doctors button */}
          <Link
            href="/admin/doctors"
            className="flex items-center gap-2 rounded-md bg-green-500 px-4 py-2 text-sm font-medium text-white hover:bg-green-600"
          >
            <Image
              src="/assets/icons/appointments.svg"
              width={20}
              height={20}
              alt="doctors"
            />
            Manage Doctors
          </Link>
          <AdminLogoutButton />
        </div>

        <p className="text-16-semibold">Admin Dashboard</p>
      </header>

      <main className="admin-main">
        <section className="w-full space-y-4">
          <h1 className="header">Welcome 👋</h1>
          <p className="text-dark-700">
            Start the day with managing new appointments
          </p>
        </section>

        <section className="admin-stat">
          <StatCard
            type="appointments"
            count={safeAppointments.scheduledCount}
            label="Scheduled appointments"
            icon={"/assets/icons/appointments.svg"}
          />
          <StatCard
            type="pending"
            count={safeAppointments.pendingCount}
            label="Pending appointments"
            icon={"/assets/icons/pending.svg"}
          />
          <StatCard
            type="cancelled"
            count={safeAppointments.cancelledCount}
            label="Cancelled appointments"
            icon={"/assets/icons/cancelled.svg"}
          />
        </section>

        <DataTable columns={columns} data={safeAppointments.documents} />
      </main>
    </div>
  );
};

export default AdminPage;
