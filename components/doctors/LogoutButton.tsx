"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    try {
      const res = await fetch("/api/doctors/logout", { method: "POST" });
      if (!res.ok) throw new Error("Logout failed");
      router.replace("/");
    } catch (err) {
      console.error("Logout failed:", err);
      alert("Logout failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleLogout}
      disabled={loading}
      className="text-red-400 text-sm hover:text-red-300"
    >
      {loading ? "Logging out..." : "Logout"}
    </button>
  );
}
