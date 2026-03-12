import { getPatient } from "@/lib/actions/patient.actions";
import { CallClient } from "./CallClient";

const CallPage = async ({
  params,
}: {
  params: { userId: string; appointmentId: string };
}) => {
  let userName = "Patient";

  try {
    const patient = await getPatient(params.userId);
    if (patient?.name) {
      userName = patient.name;
    }
  } catch (error) {
    console.error("Could not fetch patient:", error);
  }

  return (
    <div className="flex h-screen flex-col items-center justify-center bg-dark-300 p-6">
      <h1 className="header mb-6">Video Consultation</h1>
      <div className="w-full max-w-4xl">
        <CallClient
          userId={params.userId} //use params.userId directly, NOT patient.$id
          userName={userName}
          appointmentId={params.appointmentId}
        />
      </div>
    </div>
  );
};

export default CallPage;
