"use client";

import React from "react";
import { signOut } from "next-auth/react";

export default function HomePage() {
  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      await signOut({ callbackUrl: "/" });
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <main className="grid place-content-center h-screen w-screen text-center">
      <p className="text-4xl font-bold font-darkergrotesque">
        Hello! contact your admin to get access to the app!
      </p>
      <p className="text-xl font-darkergrotesque">
        Once your admin confirms that the role has been changed, please{" "}
        <button className="underline" onClick={handleLogout}>
          login again.
        </button>
      </p>
    </main>
  );
}
