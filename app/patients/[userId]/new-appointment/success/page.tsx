// import Image from "next/image";
// import Link from "next/link";

// import { Button } from "@/components/ui/button";
// import { getDoctorByName } from "@/lib/actions/doctor.actions";
// import { getAppointment } from "@/lib/actions/appointment.actions";
// import { formatDateTime } from "@/lib/utils";

// import * as Sentry from "@sentry/nextjs";

// const RequestSuccess = async ({
//   searchParams,
//   params: { userId },
// }: SearchParamProps) => {
//   const appointmentId = (searchParams?.appointmentId as string) || "";
//   const appointment = await getAppointment(appointmentId);

//   const doctor = Doctors.find(
//     (doctor) => doctor.name === appointment.primaryPhysician
//   );

//   Sentry.captureMessage(`User ${userId} viewed request success page`);

//   return (
//     <div className=" flex h-screen max-h-screen px-[5%]">
//       <div className="success-img">
//         <Link href="/">
//           <Image
//             src="/assets/icons/logo-full.svg"
//             height={1000}
//             width={1000}
//             alt="logo"
//             className="h-10 w-fit"
//           />
//         </Link>

//         <section className="flex flex-col items-center">
//           <Image
//             src="/assets/gifs/success.gif"
//             height={300}
//             width={280}
//             alt="success"
//           />
//           <h2 className="header mb-6 max-w-[600px] text-center">
//             Your <span className="text-green-500">appointment request</span> has
//             been successfully submitted!
//           </h2>
//           <p>We&apos;ll be in touch shortly to confirm.</p>
//         </section>

//         <section className="request-details">
//           <p>Requested appointment details: </p>
//           <div className="flex items-center gap-3">
//             <Image
//               src={doctor?.image!}
//               alt="doctor"
//               width={100}
//               height={100}
//               className="size-6"
//             />
//             <p className="whitespace-nowrap">Dr. {doctor?.name}</p>
//           </div>
//           <div className="flex gap-2">
//             <Image
//               src="/assets/icons/calendar.svg"
//               height={24}
//               width={24}
//               alt="calendar"
//             />
//             <p> {formatDateTime(appointment.schedule).dateTime}</p>
//           </div>
//         </section>

//         {/*  Join Video Call button */}
//         <Button variant="outline" className="shad-primary-btn" asChild>
//           <Link href={`/patients/${userId}/appointments/${appointmentId}/call`}>
//             Join Video Call
//           </Link>
//         </Button>

//         <Button variant="outline" className="shad-primary-btn" asChild>
//           <Link href={`/patients/${userId}/new-appointment`}>
//             New Appointment
//           </Link>
//         </Button>

//         <p className="copyright">© 2026 CarePluse</p>
//       </div>
//     </div>
//   );
// };

// export default RequestSuccess;

import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { getAppointment } from "@/lib/actions/appointment.actions";
import { getDoctorByName } from "@/lib/actions/doctor.actions"; //fetch from DB
import { formatDateTime } from "@/lib/utils";

import * as Sentry from "@sentry/nextjs";

const RequestSuccess = async ({ searchParams, params }: SearchParamProps) => {
  const appointmentId = (searchParams?.appointmentId as string) || "";

  const userId = params?.userId || (searchParams?.userId as string) || "";

  console.log("params:", params);
  console.log("userId:", userId);
  console.log("appointmentId:", appointmentId);

  const appointment = await getAppointment(appointmentId);

  if (!appointment) {
    return (
      <div className="flex h-screen items-center justify-center px-6 text-center">
        <div className="max-w-md space-y-4">
          <h1 className="text-2xl font-bold text-white">
            Appointment not found
          </h1>
          <p className="text-sm text-dark-600">
            We could not load the appointment details for this request.
          </p>
          <Button variant="outline" className="shad-primary-btn" asChild>
            <Link href={`/patients/${userId}/new-appointment`}>
              Back to Appointment
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  // Fetch doctor from DB instead of static constants
  const doctor = await getDoctorByName(appointment.primaryPhysician);

  Sentry.captureMessage(`User ${userId} viewed request success page`);

  return (
    <div className="flex h-screen max-h-screen px-[5%]">
      <div className="success-img">
        <Link href="/">
          <Image
            src="/assets/icons/logo-full.svg"
            height={1000}
            width={1000}
            alt="logo"
            className="h-10 w-fit"
          />
        </Link>

        <section className="flex flex-col items-center">
          <Image
            src="/assets/gifs/success.gif"
            height={300}
            width={280}
            alt="success"
          />
          <h2 className="header mb-6 max-w-[600px] text-center">
            Your <span className="text-green-500">appointment request</span> has
            been successfully submitted!
          </h2>
          <p>We&apos;ll be in touch shortly to confirm.</p>
        </section>

        <section className="request-details">
          <p>Requested appointment details:</p>
          <div className="flex items-center gap-3">
            {doctor?.image && (
              <Image
                src={doctor.image}
                alt="doctor"
                width={100}
                height={100}
                className="size-6 rounded-full object-cover"
              />
            )}
            <p className="whitespace-nowrap">
              Dr. {doctor?.name ?? appointment.primaryPhysician}
            </p>
          </div>
          <div className="flex gap-2">
            <Image
              src="/assets/icons/calendar.svg"
              height={24}
              width={24}
              alt="calendar"
            />
            <p>{formatDateTime(appointment.schedule).dateTime}</p>
          </div>
        </section>

        {/* Join Video Call button */}
        {/*<Button variant="outline" className="shad-primary-btn" asChild>
          <Link href={`/patients/${userId}/appointments/${appointmentId}/call`}>
            Join Video Call
          </Link>
        </Button>*/}

        <Button variant="outline" className="shad-primary-btn" asChild>
          <Link href={`/patients/${userId}/new-appointment`}>
            New Appointment
          </Link>
        </Button>

        <p className="copyright">© 2026 CarePluse</p>
      </div>
    </div>
  );
};

export default RequestSuccess;
