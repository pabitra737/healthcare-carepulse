"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

export default function DoctorLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    setError("");

    const res = await fetch("/api/doctors/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
      headers: { "Content-Type": "application/json" },
    });

    const data = await res.json();
    setLoading(false);

    if (res.ok) {
      router.push(`/doctors/${data.doctorId}/dashboard`);
    } else {
      setError(data.error || "Invalid credentials");
    }
  };

  return (
    <>
      <div className="page-shell flex min-h-[100dvh] flex-col md:flex-row">
        <section className="remove-scrollbar container my-auto w-full">
          <div className="page-panel sub-container max-w-[496px] py-8 sm:py-10">
            <Image
              src="/assets/icons/logo-full.svg"
              height={1000}
              width={1000}
              alt="logo"
              className="mb-8 h-10 w-fit sm:mb-12"
            />

            <h1 className="header mb-2">Doctor Login 👨‍⚕️</h1>
            <p className="text-dark-700 mb-8">
              Sign in to access your appointments
            </p>

            {error && <p className="text-red-500 mb-4 text-sm">{error}</p>}

            <div className="flex flex-col gap-4">
              <div>
                <label className="text-dark-700 text-sm mb-1 block">
                  Email
                </label>
                <input
                  type="email"
                  placeholder="doctor@carepulse.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="shad-input w-full"
                />
              </div>

              <div>
                <label className="text-dark-700 text-sm mb-1 block">
                  Password
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                  className="shad-input w-full"
                />
              </div>

              <button
                onClick={handleLogin}
                disabled={loading}
                className="shad-primary-btn w-full mt-4"
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>

              <p className="text-dark-700 text-sm text-center">
                Are you a patient?{" "}
                <Link
                  href="/patients/login"
                  className="text-green-500 hover:underline"
                >
                  Go to Patient Portal
                </Link>
              </p>
            </div>

            <p className="copyright mt-10 py-12">© 2026 CarePulse</p>
          </div>
        </section>

        <Image
          src="/assets/images/appointment-img.png"
          height={1500}
          width={1500}
          alt="doctor login"
          className="side-img max-w-[390px] bg-bottom"
        />
      </div>
    </>
  );
}
