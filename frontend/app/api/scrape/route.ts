import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST(req: Request) {
   try {
     const DB_PATH = path.join(process.cwd(), 'mock-worker-data.json');
     const { platform } = await req.json();
     const platformKey = platform.toLowerCase();

     const data = JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
     
     const pData = {
       verified_income: Math.floor(Math.random() * 8000) + 12000,
       total_trips: Math.floor(Math.random() * 150) + 200,
       rating: parseFloat((Math.random() * (4.9 - 4.5) + 4.5).toFixed(1)),
       active_hours: Math.floor(Math.random() * 30) + 40,
       completion_rate: Math.floor(Math.random() * 10) + 90,
       status: "Active",
       onboarding: "2024-05-22",
       last_30_days: 12000
     };
     
     const platforms = { ...data.platforms, [platformKey]: pData };
     
     let totalInc = 0, totalHrs = 0;
     Object.values(platforms).forEach((p: any) => { totalInc += p.verified_income; totalHrs += p.active_hours; });
     
     const updated = { 
       ...data, 
       platforms, 
       aggregated_stats: { ...data.aggregated_stats, total_income: totalInc, total_hours: totalHrs } 
     };

     fs.writeFileSync(DB_PATH, JSON.stringify(updated, null, 2));
     return NextResponse.json(updated);
   } catch (error) {
     return NextResponse.json({ success: false, error: "Scraper execution failed backend." }, { status: 500 });
   }
}
