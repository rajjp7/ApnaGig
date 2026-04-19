import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'mock-worker-data.json');
const VAULT_VERSION = 3;

const DEFAULT_DB = {
  version: VAULT_VERSION,
  name: "Alex Mercer",
  phone: "+919876543210",
  address: "MG Road, Bengaluru, Karnataka",
  openToWork: false,
  settings: { phone: "+919876543210", notifications: true },
  platforms: {
    uber:          { verified_income: 22500, last_30_days: 23500, total_trips: 2340, rating: 4.8, completion_rate: 97.2, status: "Active", onboarding: "2023-08-10", active_hours: 120 },
    ola:           { verified_income: 19350, last_30_days: 20100, total_trips: 1980, rating: 4.7, completion_rate: 96.5, status: "Active", onboarding: "2023-11-03", active_hours: 110 },
    zomato:        { verified_income: 14317, last_30_days: 15200, total_trips: 1850, rating: 4.9, completion_rate: 98.5, status: "Active", onboarding: "2024-01-15", active_hours: 80  },
    swiggy:        { verified_income: 10583, last_30_days: 9800,  total_trips: 1390, rating: 4.7, completion_rate: 96.0, status: "Active", onboarding: "2024-05-22", active_hours: 75  },
    upwork:        { verified_income: 46833, last_30_days: 52000, total_trips: 312,  rating: 4.9, completion_rate: 99.0, status: "Active", onboarding: "2022-06-18", active_hours: 60  },
    fiverr:        { verified_income: 34917, last_30_days: 38500, total_trips: 428,  rating: 4.8, completion_rate: 97.5, status: "Active", onboarding: "2023-02-11", active_hours: 50  },
    urban_company: { verified_income: 24367, last_30_days: 26200, total_trips: 876,  rating: 4.8, completion_rate: 95.8, status: "Active", onboarding: "2023-09-05", active_hours: 70  },
    porter:        { verified_income: 16917, last_30_days: 17800, total_trips: 740,  rating: 4.6, completion_rate: 94.3, status: "Active", onboarding: "2024-03-14", active_hours: 90  },
    dunzo:         { verified_income: 13583, last_30_days: 14200, total_trips: 1120, rating: 4.7, completion_rate: 95.1, status: "Active", onboarding: "2024-01-20", active_hours: 85  },
    other:         { verified_income: 17667, last_30_days: 19500, total_trips: 520,  rating: 4.5, completion_rate: 93.0, status: "Active", onboarding: "2024-02-01", active_hours: 65  },
  },
  aggregated_stats: {
    total_income: 221034,
    total_hours: 805,
    global_rating: 4.74,
    lifetime_trips: 11556,
    months_active: 34,
  },
  confidence: {
    score: 45,
    max_score: 100,
    tier: "low",
    tier_label: "Low confidence — more verification needed",
    signals: [
      { label: "Name verified",           points: 10, status: "pass" },
      { label: "Phone confirmed",         points: 10, status: "pass" },
      { label: "Address provided",        points: 5,  status: "pass" },
      { label: "Platform linked",         points: 10, status: "pass" },
      { label: "Multiple platforms",      points: 5,  status: "pass" },
      { label: "Bank statement verified", points: 0,  status: "fail" },
      { label: "AA consent verified",     points: 0,  status: "fail" },
      { label: "No fraud flags",          points: 5,  status: "pass" },
    ],
  },
};

export async function GET() {
  try {
    let vault: any;
    if (fs.existsSync(DB_PATH)) {
      const raw = JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
      vault = raw.version === VAULT_VERSION ? raw : { ...DEFAULT_DB };
    } else {
      vault = { ...DEFAULT_DB };
      fs.writeFileSync(DB_PATH, JSON.stringify(vault, null, 2));
    }

    // Sync bank_verified from backend: if workers exist (onboarding happened),
    // use their actual bank_verified status. If no workers, force false.
    try {
      const backendRes = await fetch('http://localhost:8000/workers', {
        signal: AbortSignal.timeout(1500),
      });
      if (backendRes.ok) {
        const workers: any[] = await backendRes.json();
        if (workers.length > 0) {
          const anyVerified = workers.some((w) => w.bank_verified === true);
          vault.bank_verified = anyVerified;
          // Keep confidence signals in sync
          vault.confidence = {
            ...vault.confidence,
            signals: (vault.confidence?.signals ?? []).map((s: any) =>
              s.label === "Bank statement verified"
                ? { ...s, points: anyVerified ? (vault.bank_score ?? 10) : 0, status: anyVerified ? "pass" : "fail" }
                : s
            ),
          };
        } else {
          // No onboarded workers — bank verification must be false
          vault.bank_verified = false;
          vault.bank_score = 0;
          vault.confidence = {
            ...vault.confidence,
            signals: (vault.confidence?.signals ?? []).map((s: any) =>
              s.label === "Bank statement verified"
                ? { ...s, points: 0, status: "fail" }
                : s
            ),
          };
        }
      }
    } catch {
      // Backend unreachable — keep local vault value but do not trust a stale true
    }

    return NextResponse.json(vault);
  } catch {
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
