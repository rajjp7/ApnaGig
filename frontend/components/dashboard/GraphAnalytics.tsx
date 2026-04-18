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
      <div className="p-6 bg-[#FAFAF9] border border-gray-200 rounded-3xl w-full h-80 shadow-xl">
        <h3 className="text-[#6B7280] text-xs font-semibold uppercase tracking-wider mb-6">Aggregate Income Map</h3>
        <ResponsiveContainer width="100%" height="80%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
            <XAxis dataKey="name" stroke="#71717a" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis stroke="#71717a" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val}`} />
            <Tooltip 
              cursor={{ fill: '#18181b' }} 
              contentStyle={{ backgroundColor: '#09090b', border: '1px solid #27272a', borderRadius: '12px' }} 
              itemStyle={{ color: '#fff', fontSize: '14px', fontWeight: 'bold' }}
            />
            <Bar dataKey="income" fill="#ffffff" radius={[4, 4, 0, 0]} barSize={40} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="p-6 bg-[#FAFAF9] border border-gray-200 rounded-3xl w-full h-80 shadow-xl">
        <h3 className="text-[#6B7280] text-xs font-semibold uppercase tracking-wider mb-6">Delivery Active Hours</h3>
        <ResponsiveContainer width="100%" height="80%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
            <XAxis dataKey="name" stroke="#71717a" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis stroke="#71717a" fontSize={11} tickLine={false} axisLine={false} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#09090b', border: '1px solid #27272a', borderRadius: '12px' }} 
            />
            <Line type="monotone" dataKey="hours" stroke="#fff" strokeWidth={3} dot={{ fill: '#fff', strokeWidth: 2, r: 4 }} activeDot={{ r: 6 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
