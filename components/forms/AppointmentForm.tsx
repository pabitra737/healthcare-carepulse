// "use client";

// import { zodResolver } from "@hookform/resolvers/zod";
// import Image from "next/image";
// import { useRouter } from "next/navigation";
// import { Dispatch, SetStateAction, useState } from "react";
// import { useForm } from "react-hook-form";
// import { z } from "zod";

// import { SelectItem } from "@/components/ui/select";
// import { Doctors } from "@/constants";
// import {
//   createAppointment,
//   updateAppointment,
// } from "@/lib/actions/appointment.actions";
// import { getAppointmentSchema } from "@/lib/validation";
// import { Appointment } from "@/types/appwrite.types";

// import "react-datepicker/dist/react-datepicker.css";

// import CustomFormField, { FormFieldType } from "../CustomFormField";
// import SubmitButton from "../SubmitButton";
// import { Form } from "../ui/form";

// export const AppointmentForm = ({
//   userId,
//   patientId,
//   type = "create",
//   appointment,
//   setOpen,
// }: {
//   userId: string;
//   patientId: string;
//   type: "create" | "schedule" | "cancel";
//   appointment?: Appointment;
//   setOpen?: Dispatch<SetStateAction<boolean>>;
// }) => {
//   const router = useRouter();
//   const [isLoading, setIsLoading] = useState(false);

//   const AppointmentFormValidation = getAppointmentSchema(type);

//   const form = useForm<z.infer<typeof AppointmentFormValidation>>({
//     resolver: zodResolver(AppointmentFormValidation),
//     defaultValues: {
//       primaryPhysician: appointment ? appointment?.primaryPhysician : "",
//       schedule: appointment
//         ? new Date(appointment?.schedule!)
//         : new Date(Date.now()),
//       reason: appointment ? appointment.reason : "",
//       note: appointment?.note || "",
//       cancellationReason: appointment?.cancellationReason || "",
//     },
//   });

//   const onSubmit = async (
//     values: z.infer<typeof AppointmentFormValidation>
//   ) => {
//     setIsLoading(true);

//     let status;
//     switch (type) {
//       case "schedule":
//         status = "scheduled";
//         break;
//       case "cancel":
//         status = "cancelled";
//         break;
//       default:
//         status = "pending";
//     }

//     try {
//       if (type === "create" && patientId) {
//         const appointment = {
//           userId,
//           patient: patientId,
//           primaryPhysician: values.primaryPhysician,
//           schedule: new Date(values.schedule),
//           reason: values.reason!,
//           status: status as Status,
//           note: values.note,
//           cancellationReason: "",
//         };

//         const newAppointment = await createAppointment(appointment);

//         if (newAppointment) {
//           form.reset();
//           router.push(
//             `/patients/${userId}/new-appointment/success?appointmentId=${newAppointment.$id}`
//           );
//         }
//       } else {
//         const appointmentToUpdate = {
//           userId,
//           appointmentId: appointment?.$id!,
//           appointment: {
//             primaryPhysician: values.primaryPhysician,
//             schedule: new Date(values.schedule),
//             status: status as Status,
//             cancellationReason: values.cancellationReason,
//           },
//           type,
//           timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
//         };

//         const updatedAppointment = await updateAppointment(appointmentToUpdate);

//         if (updatedAppointment) {
//           setOpen && setOpen(false);
//           form.reset();
//         }
//       }
//     } catch (error) {
//       console.log(error);
//     }
//     setIsLoading(false);
//   };

//   let buttonLabel;
//   switch (type) {
//     case "cancel":
//       buttonLabel = "Cancel Appointment";
//       break;
//     case "schedule":
//       buttonLabel = "Schedule Appointment";
//       break;
//     default:
//       buttonLabel = "Submit Appointment";
//   }

//   return (
//     <Form {...form}>
//       <form onSubmit={form.handleSubmit(onSubmit)} className="flex-1 space-y-6">
//         {type === "create" && (
//           <section className="mb-12 space-y-4">
//             <h1 className="header">New Appointment</h1>
//             <p className="text-dark-700">
//               Request a new appointment in 10 seconds.
//             </p>
//           </section>
//         )}

//         {type !== "cancel" && (
//           <>
//             <CustomFormField
//               fieldType={FormFieldType.SELECT}
//               control={form.control}
//               name="primaryPhysician"
//               label="Doctor"
//               placeholder="Select a doctor"
//             >
//               {Doctors.map((doctor, i) => (
//                 <SelectItem key={doctor.name + i} value={doctor.name}>
//                   <div className="flex cursor-pointer items-center gap-2">
//                     <Image
//                       src={doctor.image}
//                       width={32}
//                       height={32}
//                       alt="doctor"
//                       className="rounded-full border border-dark-500"
//                     />
//                     <p>{doctor.name}</p>
//                   </div>
//                 </SelectItem>
//               ))}
//             </CustomFormField>

//             <CustomFormField
//               fieldType={FormFieldType.DATE_PICKER}
//               control={form.control}
//               name="schedule"
//               label="Expected appointment date"
//               showTimeSelect
//               dateFormat="MM/dd/yyyy  -  h:mm aa"
//             />

//             <div
//               className={`flex flex-col gap-6  ${type === "create" && "xl:flex-row"}`}
//             >
//               <CustomFormField
//                 fieldType={FormFieldType.TEXTAREA}
//                 control={form.control}
//                 name="reason"
//                 label="Appointment reason"
//                 placeholder="Annual montly check-up"
//                 disabled={type === "schedule"}
//               />

//               <CustomFormField
//                 fieldType={FormFieldType.TEXTAREA}
//                 control={form.control}
//                 name="note"
//                 label="Comments/notes"
//                 placeholder="Prefer afternoon appointments, if possible"
//                 disabled={type === "schedule"}
//               />
//             </div>
//           </>
//         )}

//         {type === "cancel" && (
//           <CustomFormField
//             fieldType={FormFieldType.TEXTAREA}
//             control={form.control}
//             name="cancellationReason"
//             label="Reason for cancellation"
//             placeholder="Urgent meeting came up"
//           />
//         )}

//         <SubmitButton
//           isLoading={isLoading}
//           className={`${type === "cancel" ? "shad-danger-btn" : "shad-primary-btn"} w-full`}
//         >
//           {buttonLabel}
//         </SubmitButton>
//       </form>
//     </Form>
//   );
// };

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { SelectItem } from "@/components/ui/select";
import {
  createAppointment,
  updateAppointment,
} from "@/lib/actions/appointment.actions";
import { getAppointmentSchema } from "@/lib/validation";
import { Appointment } from "@/types/appwrite.types";

import "react-datepicker/dist/react-datepicker.css";

import CustomFormField, { FormFieldType } from "../CustomFormField";
import SubmitButton from "../SubmitButton";
import { Form } from "../ui/form";

//doctor type
type Doctor = {
  $id: string;
  name: string;
  image: string;
  specialty: string;
};

type AppointmentFormProps = {
  userId: string;
  patientId: string;
  type?: "create" | "schedule" | "cancel";
  appointment?: Appointment;
  setOpen?: Dispatch<SetStateAction<boolean>>;
};

export const AppointmentForm = ({
  userId,
  patientId,
  type = "create",
  appointment,
  setOpen,
}: AppointmentFormProps) => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [doctors, setDoctors] = useState<Doctor[]>([]); //doctors from database

  // Fetch doctors from database
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await fetch("/api/doctors/list");
        const data = await res.json();
        setDoctors(data.doctors || []);
      } catch (error) {
        console.error("Failed to fetch doctors:", error);
      }
    };
    fetchDoctors();
  }, []);

  // Get validation schema based on form type
  const AppointmentFormValidation = getAppointmentSchema(type);

  // Initialize form
  const form = useForm<z.infer<typeof AppointmentFormValidation>>({
    resolver: zodResolver(AppointmentFormValidation),
    defaultValues: {
      primaryPhysician: appointment?.primaryPhysician || "",
      schedule: appointment?.schedule
        ? new Date(appointment.schedule)
        : new Date(),
      reason: appointment?.reason || "",
      note: appointment?.note || "",
      cancellationReason: appointment?.cancellationReason || "",
    },
  });

  // Submit handler
  const onSubmit = async (
    values: z.infer<typeof AppointmentFormValidation>
  ) => {
    setIsLoading(true);

    try {
      let status: "pending" | "scheduled" | "cancelled";

      switch (type) {
        case "schedule":
          status = "scheduled";
          break;
        case "cancel":
          status = "cancelled";
          break;
        default:
          status = "pending";
      }

      // CREATE APPOINTMENT
      if (type === "create") {
        if (!patientId) {
          throw new Error("patientId is required to create an appointment.");
        }

        const appointmentData = {
          userId,
          patientId,
          primaryPhysician: values.primaryPhysician,
          schedule: new Date(values.schedule),
          reason: values.reason || "",
          note: values.note || "",
          status,
          cancellationReason: "",
        };

        console.log("Creating appointment:", appointmentData);

        const newAppointment = await createAppointment(appointmentData);

        if (newAppointment) {
          form.reset();

          router.push(
            `/patients/${userId}/new-appointment/success?appointmentId=${newAppointment.$id}&userId=${userId}`
          );
        }
      }

      // UPDATE APPOINTMENT
      else {
        if (!appointment?.$id) {
          throw new Error("appointmentId is missing for update.");
        }

        const appointmentToUpdate = {
          userId,
          appointmentId: appointment.$id,
          appointment: {
            patient: appointment?.patient,
            primaryPhysician: values.primaryPhysician,
            schedule: new Date(values.schedule),
            status,
            cancellationReason: values.cancellationReason || "",
          },
          type,
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        };

        console.log("Updating appointment:", appointmentToUpdate);

        const updatedAppointment = await updateAppointment(appointmentToUpdate);

        if (updatedAppointment) {
          form.reset();

          if (setOpen) setOpen(false);
        }
      }
    } catch (error) {
      console.error("Appointment submission error:", error);
    }

    setIsLoading(false);
  };

  // Button label logic
  let buttonLabel = "Submit Appointment";

  if (type === "cancel") buttonLabel = "Cancel Appointment";
  if (type === "schedule") buttonLabel = "Schedule Appointment";

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex-1 space-y-6">
        {type === "create" && (
          <section className="mb-12 space-y-4">
            <h1 className="header">New Appointment</h1>
            <p className="text-dark-700">
              Request a new appointment in 10 seconds.
            </p>
          </section>
        )}

        {type !== "cancel" && (
          <>
            {/* Doctor Selection */}
            <CustomFormField
              fieldType={FormFieldType.SELECT}
              control={form.control}
              name="primaryPhysician"
              label="Doctor"
              placeholder="Select a doctor"
            >
              {doctors.length === 0 ? (
                <SelectItem value="loading" disabled>
                  Loading doctors...
                </SelectItem>
              ) : (
                doctors.map((doctor) => (
                  <SelectItem key={doctor.$id} value={doctor.name}>
                    <div className="flex items-center gap-2">
                      <Image
                        src={doctor.image}
                        width={32}
                        height={32}
                        alt={doctor.name}
                        className="rounded-full border border-dark-500"
                      />
                      <p>{doctor.name}</p>
                      <p className="text-xs text-dark-600">
                        {doctor.specialty}
                      </p>
                    </div>
                  </SelectItem>
                ))
              )}
            </CustomFormField>

            {/* Schedule */}
            <CustomFormField
              fieldType={FormFieldType.DATE_PICKER}
              control={form.control}
              name="schedule"
              label="Appointment date"
              showTimeSelect
              disablePastDates
              dateFormat="MM/dd/yyyy - h:mm aa"
            />

            {/* Reason and Note */}
            <div className="flex flex-col gap-6 xl:flex-row">
              <CustomFormField
                fieldType={FormFieldType.TEXTAREA}
                control={form.control}
                name="reason"
                label="Reason"
                placeholder="Enter reason"
                disabled={type === "schedule"}
              />

              <CustomFormField
                fieldType={FormFieldType.TEXTAREA}
                control={form.control}
                name="note"
                label="Note"
                placeholder="Additional notes"
                disabled={type === "schedule"}
              />
            </div>
          </>
        )}

        {/* Cancellation reason */}
        {type === "cancel" && (
          <CustomFormField
            fieldType={FormFieldType.TEXTAREA}
            control={form.control}
            name="cancellationReason"
            label="Cancellation reason"
            placeholder="Enter reason"
          />
        )}

        {/* Submit Button */}
        <SubmitButton isLoading={isLoading} className="w-full shad-primary-btn">
          {buttonLabel}
        </SubmitButton>
      </form>
    </Form>
  );
};
