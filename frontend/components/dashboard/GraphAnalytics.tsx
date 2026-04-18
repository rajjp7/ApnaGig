"use client";
import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line } from 'recharts';
import { useIdentityData } from "@/lib/useIdentityData";

export default function GraphAnalytics() {
  const { data: db, loading } = useIdentityData();

  if (loading || !db) return <div className="p-8 mt-12 border border-gray-100 rounded-3xl text-[#6B7280] text-center animate-pulse">Initializing dynamic charting context...</div>;

  const data = Object.entries(db.platforms || {}).map(([key, val]: any) => ({
      name: key.toUpperCase(),
      income: val.verified_income,
      hours: val.active_hours,
      rating: val.rating
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-12 w-full">
      <div className="p-6 bg-[#0D6E6E] border-none rounded-3xl w-full h-80 shadow-xl hover:shadow-[0_0_20px_rgba(13,110,110,0.4)] transition-shadow">
        <h3 className="text-white/80 text-xs font-semibold uppercase tracking-wider mb-6">Aggregate Income Map</h3>
        <ResponsiveContainer width="100%" height="80%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
            <XAxis dataKey="name" stroke="#fff" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis stroke="#fff" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val}`} />
            <Tooltip 
              cursor={{ fill: 'rgba(255,255,255,0.1)' }} 
              contentStyle={{ backgroundColor: '#1A1A2E', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '12px' }} 
              itemStyle={{ color: '#fff', fontSize: '14px', fontWeight: 'bold' }}
            />
            <Bar dataKey="income" fill="#F5A623" radius={[4, 4, 0, 0]} barSize={40} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="p-6 bg-[#0D6E6E] border-none rounded-3xl w-full h-80 shadow-xl hover:shadow-[0_0_20px_rgba(13,110,110,0.4)] transition-shadow">
        <h3 className="text-white/80 text-xs font-semibold uppercase tracking-wider mb-6">Delivery Active Hours</h3>
        <ResponsiveContainer width="100%" height="80%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
            <XAxis dataKey="name" stroke="#fff" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis stroke="#fff" fontSize={11} tickLine={false} axisLine={false} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1A1A2E', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '12px' }} 
            />
            <Line type="monotone" dataKey="hours" stroke="#F5A623" strokeWidth={3} dot={{ fill: '#F5A623', strokeWidth: 2, r: 4 }} activeDot={{ r: 6, fill: '#fff' }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
