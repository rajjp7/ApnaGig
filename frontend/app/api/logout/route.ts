import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'mock-worker-data.json');

const FRESH_STATE = {
  version: 3,
  name: "",
  phone: "",
  address: "",
  openToWork: false,
  settings: { phone: "", notifications: true },
  platforms: {},
  aggregated_stats: { total_income: 0, total_hours: 0, global_rating: 0, lifetime_trips: 0, months_active: 0 },
  confidence: {
    score: 0,
    max_score: 100,
    tier: "low",
    tier_label: "Low confidence — more verification needed",
    signals: [
      { label: "Name verified",           points: 0, status: "fail" },
      { label: "Phone confirmed",         points: 0, status: "fail" },
      { label: "Address provided",        points: 0, status: "fail" },
      { label: "Platform linked",         points: 0, status: "fail" },
      { label: "Multiple platforms",      points: 0, status: "skip" },
      { label: "Bank statement verified", points: 0, status: "fail" },
      { label: "AA consent verified",     points: 0, status: "fail" },
      { label: "No fraud flags",          points: 5, status: "pass" },
    ],
  },
  bank_verified: false,
  bank_score: 0,
};

export async function POST() {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(FRESH_STATE, null, 2));

    const response = NextResponse.json({ success: true });
    // Clear session cookie
    response.cookies.set("apnagig_session_role", "", {
      path: "/",
      maxAge: 0,
      expires: new Date(0),
    });

    return response;
  } catch {
    const response = NextResponse.json({ success: false }, { status: 500 });
    response.cookies.set("apnagig_session_role", "", {
      path: "/",
      maxAge: 0,
      expires: new Date(0),
    });
    return response;
  }
}
