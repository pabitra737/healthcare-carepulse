"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function AddDoctorPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [imagePreview, setImagePreview] = useState<string>(
    "/assets/images/dr-green.png"
  );
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    specialty: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    setError("");
    setSuccess("");

    //  All fields mandatory including photo
    if (!form.name.trim()) {
      setError("Full name is required");
      return;
    }
    if (!form.email.trim()) {
      setError("Email is required");
      return;
    }
    //  Email format validation
    const emailRegex = /^[a-zA-Z0-9._%+-]+@carepulse\.com$/; // Only allow carepulse.com emails
    if (!emailRegex.test(form.email)) {
      setError("Email must be in format: name@carepulse.com");
      return;
    }
    if (!form.specialty.trim()) {
      setError("Specialty is required");
      return;
    }
    //  Photo is mandatory
    if (!imageFile) {
      setError("Doctor photo is required");
      return;
    }
    if (!form.password) {
      setError("Password is required");
      return;
    }
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    if (!form.confirmPassword) {
      setError("Please confirm your password");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append("name", form.name.trim());
    formData.append("email", form.email.trim());
    formData.append("password", form.password);
    formData.append("specialty", form.specialty.trim());
    if (imageFile) {
      formData.append("image", imageFile);
    }

    const res = await fetch("/api/doctors/register", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    setLoading(false);

    if (res.ok) {
      setSuccess(`Dr. ${form.name} added successfully!`);
      setTimeout(() => router.push("/admin/doctors"), 2000);
    } else {
      setError(data.error || "Failed to create doctor");
    }
  };

  return (
    <div className="flex h-screen max-h-screen">
      <section className="remove-scrollbar container my-auto">
        <div className="sub-container max-w-[496px]">
          <Image
            src="/assets/icons/logo-full.svg"
            height={1000}
            width={1000}
            alt="logo"
            className="mb-12 h-10 w-fit"
          />

          <h1 className="header mb-2">Add New Doctor 👨‍⚕️</h1>
          {/* <p className="text-dark-700 mb-8">
            Create a doctor account for the portal
          </p> */}

          {error && (
            <div className="mb-4 rounded-md bg-red-500/10 border border-red-500 p-3">
              <p className="text-red-500 text-sm"> {error}</p>
            </div>
          )}
          {success && (
            <div className="mb-4 rounded-md bg-green-500/10 border border-green-500 p-3">
              <p className="text-green-500 text-sm"> {success}</p>
            </div>
          )}

          <div className="flex flex-col gap-4">
            {/* Photo Upload - mandatory */}
            <div className="flex flex-col items-center gap-3">
              <Image
                src={imagePreview}
                alt="Doctor preview"
                width={100}
                height={100}
                className={`rounded-full size-24 object-cover border-2 ${
                  imageFile ? "border-green-500" : "border-red-500" //  red border if no photo
                }`}
              />
              <label className="cursor-pointer text-green-500 text-sm hover:underline">
                {imageFile ? " Change Photo" : " Upload Photo *"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
              {!imageFile && (
                <p className="text-red-400 text-xs">Photo is required</p>
              )}
            </div>

            {/* Full Name */}
            <div>
              <label className="text-dark-700 text-sm mb-1 block">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                name="name"
                type="text"
                placeholder="John Green"
                value={form.name}
                onChange={handleChange}
                className={`shad-input w-full ${
                  !form.name.trim()
                    ? "border-red-500/50"
                    : "border-green-500/50"
                }`}
              />
            </div>

            {/* Email */}
            <div>
              <label className="text-dark-700 text-sm mb-1 block">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                name="email"
                type="email"
                placeholder="doctor@carepulse.com"
                value={form.email}
                onChange={handleChange}
                className={`shad-input w-full ${
                  !form.email.trim()
                    ? "border-red-500/50"
                    : "border-green-500/50"
                }`}
              />
            </div>

            {/* Specialty */}
            <div>
              <label className="text-dark-700 text-sm mb-1 block">
                Specialty <span className="text-red-500">*</span>
              </label>
              <input
                name="specialty"
                type="text"
                placeholder="Cardiologist, Neurologist..."
                value={form.specialty}
                onChange={handleChange}
                className={`shad-input w-full ${
                  !form.specialty.trim()
                    ? "border-red-500/50"
                    : "border-green-500/50"
                }`}
              />
            </div>

            {/* Password */}
            <div>
              <label className="text-dark-700 text-sm mb-1 block">
                Password <span className="text-red-500">*</span>
              </label>
              <input
                name="password"
                type="password"
                placeholder="Min. 8 characters"
                value={form.password}
                onChange={handleChange}
                className={`shad-input w-full ${
                  !form.password ? "border-red-500/50" : "border-green-500/50"
                }`}
              />
            </div>

            {/* Confirm Password */}
            <div>
              <label className="text-dark-700 text-sm mb-1 block">
                Confirm Password <span className="text-red-500">*</span>
              </label>
              <input
                name="confirmPassword"
                type="password"
                placeholder="Repeat password"
                value={form.confirmPassword}
                onChange={handleChange}
                className={`shad-input w-full ${
                  !form.confirmPassword
                    ? "border-red-500/50"
                    : form.password !== form.confirmPassword
                      ? "border-red-500" //  red if mismatch
                      : "border-green-500/50" //  green if match
                }`}
              />
              {/* Live password match indicator */}
              {form.confirmPassword &&
                form.password !== form.confirmPassword && (
                  <p className="text-red-400 text-xs mt-1">
                    Passwords do not match
                  </p>
                )}
              {form.confirmPassword &&
                form.password === form.confirmPassword && (
                  <p className="text-green-400 text-xs mt-1">Passwords match</p>
                )}
            </div>

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="shad-primary-btn w-full mt-4 disabled:opacity-50"
            >
              {loading ? "Creating Doctor..." : "Create Doctor Account"}
            </button>

            <button
              onClick={() => router.push("/admin/doctors")}
              className="text-dark-700 text-sm text-center hover:text-white"
            >
              Cancel
            </button>
          </div>

          {/* Required fields note */}
          <p className="text-dark-700 text-xs mt-4 text-center">
            Fields marked with <span className="text-red-500">*</span> are
            required
          </p>
        </div>
      </section>
    </div>
  );
}
