"use client";

import { useRouter } from "next/navigation";

interface AppointmentCardProps {
  userId: string;
  appointment: { $id: string };
}

export default function AppointmentCard({
  userId,
  appointment,
}: AppointmentCardProps) {
  const router = useRouter();

  return (
    <button
      onClick={() =>
        router.push(`/patients/${userId}/appointments/${appointment.$id}/call`)
      }
      className="shad-primary-btn"
    >
      Join Video Call
    </button>
  );
}
