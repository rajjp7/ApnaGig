"use client";
import { motion } from "framer-motion";
import { DollarSign, Star, Clock, Rocket, CalendarDays } from "lucide-react";
import { useIdentityData } from "@/lib/useIdentityData";

export default function IdentityNode() {
  const { data, loading } = useIdentityData();

  if (loading || !data) return <div className="animate-pulse w-full h-32 bg-[#F9F7F4] rounded-2xl" />;

  const stats = [
    { label: "Lifetime Trips", value: `${data.aggregated_stats?.lifetime_trips || 0}`, icon: Rocket },
    { label: "Verified Income", value: `₹${data.aggregated_stats?.total_income || 0}`, icon: DollarSign },
    { label: "Global Rating", value: `${data.aggregated_stats?.global_rating || 0} / 5`, icon: Star },
    { label: "Months Active", value: `${data.aggregated_stats?.months_active || 0}`, icon: CalendarDays },
  ];

  const skills = [
    "Hyperlocal Navigation", 
    "Top 5% Delivery Time", 
    "EV Operation Certified", 
    "High Value Cargo Escort", 
    "Algorithm Optimized"
  ];

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-6 rounded-2xl bg-[#F9F7F4] border border-gray-200/80 flex flex-col justify-between hover:border-[#fef08a]/30 transition-colors duration-500 group"
          >
            <div className="flex items-center justify-between mb-8">
              <p className="text-[#6B7280] text-xs font-semibold uppercase tracking-wider">{s.label}</p>
              <div className="w-8 h-8 rounded-full bg-[#fef08a]/5 flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                <s.icon className="w-4 h-4 text-[#fef08a]" />
              </div>
            </div>
            <p className="text-2xl font-semibold text-[#1A1A2E] tracking-tight">{s.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="mt-8 p-8 bg-[#F9F7F4] border border-gray-200/80 rounded-[2rem] shadow-xl hover:border-[#fef08a]/30 transition-colors duration-500">
        <h3 className="text-[#fef08a] text-xs font-semibold uppercase tracking-wider mb-6">Validated Skills Matrix & History</h3>
        <div className="flex flex-wrap gap-3">
          {skills.map(skill => (
            <div key={skill} className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-[#6B7280] bg-[#F9F7F4]/40">
              {skill}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
