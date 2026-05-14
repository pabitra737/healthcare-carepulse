import Image from "next/image";
import { redirect } from "next/navigation";

import RegisterForm from "@/components/forms/RegisterForm";
import { getPatient, getUser } from "@/lib/actions/patient.actions";

import * as Sentry from "@sentry/nextjs";

const Register = async ({ params: { userId } }: SearchParamProps) => {
  const user = await getUser(userId);
  const patient = await getPatient(userId);

  if (patient) redirect(`/patients/${userId}/new-appointment`);

  Sentry.captureMessage(`User ${userId} viewed register page`);

  return (
    <div className="flex min-h-[100dvh] flex-col md:flex-row">
      <section className="remove-scrollbar container w-full">
        <div className="sub-container max-w-[860px] flex-1 flex-col py-8 sm:py-10">
          <Image
            src="/assets/icons/logo-full.svg"
            height={1000}
            width={1000}
            alt="patient"
            className="mb-8 h-10 w-fit sm:mb-12"
          />

          <RegisterForm user={user} />

          <p className="copyright py-12">© 2026 CarePluse</p>
        </div>
      </section>

      <Image
        src="/assets/images/register-img.png"
        height={1000}
        width={1000}
        alt="patient"
        className="side-img max-w-[390px]"
        sizes="(max-width: 768px) 100vw, 390px"
      />
    </div>
  );
};

export default Register;
