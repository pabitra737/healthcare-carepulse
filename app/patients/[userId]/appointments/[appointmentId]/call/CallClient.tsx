"use client";

import { StreamClientProvider } from "@/providers/StreamClientProvider";
import VideoCall from "@/components/VideoCall";
import { useRouter } from "next/navigation";

interface CallClientProps {
  userId: string;
  userName: string;
  appointmentId: string;
}

export const CallClient = ({
  userId,
  userName,
  appointmentId,
}: CallClientProps) => {
  const router = useRouter();

  console.log("CallClient props:", { userId, userName, appointmentId });

  if (!userId) {
    return (
      <div className="text-white text-center p-4">
        Error: User ID is missing. Please go back and try again.
      </div>
    );
  }

  return (
    <StreamClientProvider userId={userId} userName={userName}>
      <VideoCall callId={appointmentId} onDisconnect={() => router.push("/")} />
    </StreamClientProvider>
  );
};
