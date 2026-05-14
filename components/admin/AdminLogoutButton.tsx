"use client";

import { useRouter } from "next/navigation";

export default function AdminLogoutButton() {
  const router = useRouter();

  const handleLogout = () => {
    window.localStorage.removeItem("accessKey");
    router.replace("/");
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="text-red-400 text-sm hover:text-red-300"
    >
      Logout
    </button>
  );
}
