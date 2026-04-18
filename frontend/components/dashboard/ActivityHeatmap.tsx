"use client";
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export default function ActivityHeatmap() {
   const [days, setDays] = useState<number[]>([]);

   useEffect(() => {
     // Generate a pseudo-random activity density mapping representing gig workflows
     const generatedDays = Array.from({ length: 119 }, () => Math.random() > 0.5 ? Math.floor(Math.random() * 4) + 1 : 0);
     setDays(generatedDays);
   }, []);

   const colors = ['bg-[#F9F7F4]', 'bg-gray-100', 'bg-[#fef08a]/40', 'bg-[#fef08a]/70', 'bg-[#fef08a]'];
   
   return (
     <div className="p-8 bg-[#F9F7F4] border border-gray-200/80 rounded-[2rem] w-full flex flex-col gap-6 shadow-xl group hover:border-[#fef08a]/30 transition-colors duration-500 overflow-hidden relative">
       <div className="absolute top-0 right-0 p-8 w-1/2 h-full bg-gradient-to-l from-black pointer-events-none z-10" />
       
       <div className="flex items-center justify-between z-20">
         <h3 className="text-[#6B7280] text-xs font-semibold uppercase tracking-wider">Temporal Delivery Density</h3>
       </div>

       <div className="flex gap-2 w-full overflow-hidden">
         {/* Columns mapping representing weeks, Rows representing days */}
         {Array.from({ length: 17 }).map((_, colIndex) => (
           <div key={colIndex} className="flex flex-col gap-2">
             {Array.from({ length: 7 }).map((_, rowIndex) => {
                const dayIndex = colIndex * 7 + rowIndex;
                const density = days[dayIndex] || 0;
                return (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.8 }} 
                    animate={{ opacity: 1, scale: 1 }} 
                    transition={{ delay: dayIndex * 0.005 }} 
                    key={dayIndex} 
                    className={`w-3 h-3 md:w-3.5 md:h-3.5 rounded-sm ${colors[density]} border border-zinc-950`} 
                  />
                )
             })}
           </div>
         ))}
       </div>

       <div className="flex items-center gap-2 mt-2 text-xs text-zinc-600 z-20">
         <span>Less</span>
         <div className="flex gap-1.5">
           {colors.map(c => <div key={c} className={`w-3 h-3 rounded-sm ${c}`} />)}
         </div>
         <span>More</span>
       </div>
     </div>
   )
}
