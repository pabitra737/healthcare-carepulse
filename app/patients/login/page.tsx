import Image from "next/image";

import { PatientForm } from "@/components/forms/PatientForm";

const PatientLoginPage = () => {
  return (
    <>
      <div className="page-shell flex min-h-[100dvh] flex-col md:flex-row">
        <section className="remove-scrollbar container my-auto w-full">
          <div className="page-panel sub-container max-w-[520px] py-8 sm:py-10">
            <Image
              src="/assets/icons/logo-full.svg"
              height={1000}
              width={1000}
              alt="patient"
              className="mb-8 h-10 w-fit sm:mb-12"
            />

            <PatientForm />

            <div className="text-14-regular mt-10 flex flex-col items-start justify-between gap-2 text-dark-600 sm:mt-14 sm:flex-row sm:items-center">
              <p>© 2026 CarePulse</p>
              {/*<Link
                href="/doctors/login"
                className="text-green-500 hover:underline"
              >
                Doctor Login
              </Link>*/}
            </div>
          </div>
        </section>

        <Image
          src="/assets/images/onboarding-img.png"
          height={1100}
          width={1100}
          alt="patient portal"
          className="side-img max-w-[45%]"
        />
      </div>
    </>
  );
};

export default PatientLoginPage;
