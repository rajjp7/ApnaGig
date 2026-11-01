"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardNav from "@/components/dashboard/DashboardNav";
import { useAuthSession } from "@/lib/auth";
import { Loader2 } from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { isWorker, loading } = useAuthSession();

  useEffect(() => {
    if (!loading && !isWorker) {
      router.replace("/login?role=worker");
    }
  }, [loading, isWorker, router]);

  if (loading || !isWorker) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Loader2 className="w-8 h-8 text-[#0D6E6E] animate-spin" />
        <p className="text-sm font-medium text-[#6B7280]">Validating session credentials…</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 w-full relative">
      <DashboardNav />
      {children}
    </div>
  );
}
