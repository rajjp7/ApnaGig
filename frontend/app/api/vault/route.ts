import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'mock-worker-data.json');

const DEFAULT_DB = {
  name: "Alex Mercer",
  openToWork: false,
  settings: { phone: "+91", notifications: true },
  platforms: {
    zomato: { verified_income: 14000, last_30_days: 15200, total_trips: 1850, rating: 4.9, completion_rate: 98.5, status: "Active", onboarding: "2024-01-15", active_hours: 50 },
    swiggy: { verified_income: 10500, last_30_days: 9800, total_trips: 1390, rating: 4.7, completion_rate: 96.0, status: "Active", onboarding: "2024-05-22", active_hours: 45 }
  },
  aggregated_stats: {
    total_income: 24500,
    total_hours: 95,
    global_rating: 4.81,
    lifetime_trips: 3240,
    months_active: 28
  }
};

export async function GET() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_DB, null, 2));
      return NextResponse.json(DEFAULT_DB);
    }
    const data = fs.readFileSync(DB_PATH, 'utf-8');
    return NextResponse.json(JSON.parse(data));
  } catch (error) {
    return NextResponse.json(DEFAULT_DB);
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    fs.writeFileSync(DB_PATH, JSON.stringify(body, null, 2));
    return NextResponse.json({ success: true, message: "Database mutated cleanly." });
  } catch (err) {
    return NextResponse.json({ success: false, error: "Mutation failed" }, { status: 500 });
  }
}
