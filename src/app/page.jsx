"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import apiService from "../services/api";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Simple check: if token exists, go to dashboard, else go to login
    const token = apiService.getToken();
    if (token) {
      router.push("/dashboard");
    } else {
      router.push("/login");
    }
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-xl">Redirecting...</div>
    </div>
  );
}
