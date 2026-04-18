"use client";
import { useIdentityData } from "@/lib/useIdentityData";
import { CircleCheck, Calendar, Activity, IndianRupee } from "lucide-react";

export default function PlatformMetrics() {
   const { data, loading } = useIdentityData();

   if (loading || !data) return null;
   
   return (
     <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
        {Object.entries(data?.platforms || {}).map(([key, p]: any) => (
           <div key={key} className="bg-[#FAFAF9] border border-gray-200 rounded-3xl p-8 shadow-xl hover:border-gray-300 transition-colors">
              <div className="flex justify-between items-center mb-8">
                 <h3 className="text-xl tracking-tight font-medium text-[#1A1A2E] capitalize flex items-center gap-2">
                    {key} Payload
                 </h3>
                 <span className="px-3 py-1 text-xs font-bold rounded-full bg-white text-black flex items-center gap-1.5 uppercase tracking-wider">
                    <CircleCheck className="w-3.5 h-3.5" /> {p.status || "Active"}
                 </span>
              </div>
              
              <div className="space-y-4">
                 <div className="flex justify-between border-b border-gray-100 pb-4">
                   <span className="text-[#6B7280] text-sm flex items-center gap-2 font-medium"><Calendar className="w-4 h-4"/> Onboarded Context</span>
                   <span className="text-[#1A1A2E] text-sm font-medium">{p.onboarding || "N/A"}</span>
                 </div>
                 <div className="flex justify-between border-b border-gray-100 pb-4">
                   <span className="text-[#6B7280] text-sm flex items-center gap-2 font-medium"><Activity className="w-4 h-4"/> Completion Success</span>
                   <span className="text-[#1A1A2E] text-sm font-medium">{p.completion_rate || 0}%</span>
                 </div>
                 <div className="flex justify-between border-b border-gray-100 pb-4">
                   <span className="text-[#6B7280] text-sm flex items-center gap-2 font-medium"><IndianRupee className="w-4 h-4"/> Lifetime Avg. Monthly</span>
                   <span className="text-[#1A1A2E] text-sm font-medium">₹{p.verified_income || 0}</span>
                 </div>
                 <div className="flex justify-between pb-2">
                   <span className="text-[#6B7280] text-sm flex items-center gap-2 font-medium"><IndianRupee className="w-4 h-4"/> Prev. 30 Days Dispersal</span>
                   <span className="text-green-400 text-sm font-semibold">₹{p.last_30_days || 0}</span>
                 </div>
              </div>
           </div>
        ))}
     </div>
   )
}
