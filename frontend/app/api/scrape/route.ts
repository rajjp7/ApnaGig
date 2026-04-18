import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'mock-worker-data.json');

const PLATFORM_DATA: Record<string, { verified_income: number; last_30_days: number; total_trips: number; rating: number; completion_rate: number; active_hours: number; onboarding: string }> = {
  uber:          { verified_income: 22500, last_30_days: 23500, total_trips: 2340, rating: 4.8, completion_rate: 97.2, active_hours: 120, onboarding: "2023-08-10" },
  ola:           { verified_income: 19350, last_30_days: 20100, total_trips: 1980, rating: 4.7, completion_rate: 96.5, active_hours: 110, onboarding: "2023-11-03" },
  zomato:        { verified_income: 14317, last_30_days: 15200, total_trips: 1850, rating: 4.9, completion_rate: 98.5, active_hours: 80,  onboarding: "2024-01-15" },
  swiggy:        { verified_income: 10583, last_30_days: 9800,  total_trips: 1390, rating: 4.7, completion_rate: 96.0, active_hours: 75,  onboarding: "2024-05-22" },
  upwork:        { verified_income: 46833, last_30_days: 52000, total_trips: 312,  rating: 4.9, completion_rate: 99.0, active_hours: 60,  onboarding: "2022-06-18" },
  fiverr:        { verified_income: 34917, last_30_days: 38500, total_trips: 428,  rating: 4.8, completion_rate: 97.5, active_hours: 50,  onboarding: "2023-02-11" },
  "urban company": { verified_income: 24367, last_30_days: 26200, total_trips: 876, rating: 4.8, completion_rate: 95.8, active_hours: 70, onboarding: "2023-09-05" },
  porter:        { verified_income: 16917, last_30_days: 17800, total_trips: 740,  rating: 4.6, completion_rate: 94.3, active_hours: 90,  onboarding: "2024-03-14" },
  dunzo:         { verified_income: 13583, last_30_days: 14200, total_trips: 1120, rating: 4.7, completion_rate: 95.1, active_hours: 85,  onboarding: "2024-01-20" },
  other:         { verified_income: 17667, last_30_days: 19500, total_trips: 520,  rating: 4.5, completion_rate: 93.0, active_hours: 65,  onboarding: "2024-02-01" },
};

function computeConfidence(vault: any) {
  let score = 0;
  const signals = [];

  if (vault.name && vault.name.length > 2) { score += 10; signals.push({ label: "Name verified", points: 10, status: "pass" }); }
  else signals.push({ label: "Name verified", points: 0, status: "fail" });

  if (vault.phone || vault.settings?.phone) { score += 10; signals.push({ label: "Phone confirmed", points: 10, status: "pass" }); }
  else signals.push({ label: "Phone confirmed", points: 0, status: "fail" });

  if (vault.address && vault.address.length > 10) { score += 5; signals.push({ label: "Address provided", points: 5, status: "pass" }); }
  else signals.push({ label: "Address provided", points: 0, status: "fail" });

  const platformCount = Object.keys(vault.platforms || {}).length;
  if (platformCount >= 1) { score += 10; signals.push({ label: "Platform linked", points: 10, status: "pass" }); }
  else signals.push({ label: "Platform linked", points: 0, status: "fail" });

  if (platformCount >= 2) { score += 5; signals.push({ label: "Multiple platforms", points: 5, status: "pass" }); }
  else signals.push({ label: "Multiple platforms", points: 0, status: "skip" });

  signals.push({ label: "Bank statement verified", points: 0, status: "fail" });
  signals.push({ label: "AA consent verified", points: 0, status: "fail" });

  score += 5;
  signals.push({ label: "No fraud flags", points: 5, status: "pass" });

  const tier = score >= 80 ? "high" : score >= 50 ? "medium" : "low";
  const tierLabels: Record<string, string> = {
    high: "High confidence",
    medium: "Medium confidence",
    low: "Low confidence — more verification needed",
  };

  return { score, max_score: 100, tier, tier_label: tierLabels[tier], signals };
}

export async function POST(req: Request) {
  try {
    const { platform } = await req.json();
    const key = platform.toLowerCase();
    const pData = PLATFORM_DATA[key] ?? PLATFORM_DATA["other"];

    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const data = JSON.parse(raw);

    const platforms = { ...data.platforms, [key]: { ...pData, status: "Active" } };

    let totalInc = 0, totalHrs = 0, totalTrips = 0, ratingSum = 0, count = 0;
    Object.values(platforms).forEach((p: any) => {
      totalInc += p.verified_income;
      totalHrs += p.active_hours;
      totalTrips += p.total_trips;
      ratingSum += p.rating;
      count++;
    });

    const updated = {
      ...data,
      platforms,
      aggregated_stats: {
        ...data.aggregated_stats,
        total_income: totalInc,
        total_hours: totalHrs,
        lifetime_trips: totalTrips,
        global_rating: parseFloat((ratingSum / count).toFixed(2)),
      },
    };
    updated.confidence = computeConfidence(updated);

    fs.writeFileSync(DB_PATH, JSON.stringify(updated, null, 2));
    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ success: false, error: "Scraper execution failed." }, { status: 500 });
  }
}
