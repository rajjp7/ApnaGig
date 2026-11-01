import { NextResponse } from 'next/server';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';

const PLATFORM_RANGES: Record<string, { min: number; max: number; label: string }> = {
  "Uber / Ola":      { min: 18000, max: 28000, label: "Ride Payout" },
  "Zomato / Swiggy": { min: 12000, max: 20000, label: "Delivery Payout" },
  "Upwork / Fiverr": { min: 35000, max: 60000, label: "Freelance Payout" },
  "Urban Company":   { min: 20000, max: 32000, label: "Service Payout" },
  "Porter / Dunzo":  { min: 14000, max: 22000, label: "Logistics Payout" },
  "Other":           { min: 10000, max: 18000, label: "Platform Payout" },
};

const MONTH_MAP: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
  jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
};

const GIG_RE = /uber|rasier|zomato|swiggy|eternal|payoneer|upwork|fiverr|urbanclap|porter|dunzo|gig platform/i;

function parseGigIncome(text: string): {
  avg_monthly_income: number;
  income_variability_cv: number;
  months_analyzed: number;
} | null {
  const monthly: Record<string, number> = {};

  for (const line of text.split('\n')) {
    const parts = line.split('|').map(p => p.trim());
    if (parts.length < 7) continue;

    const dateStr    = parts[1];
    const description = parts[2];
    const debitStr   = parts[4];
    const creditStr  = parts[5];

    // Credit row: debit empty, credit has value, description matches gig platform
    if (!creditStr || debitStr) continue;
    if (!GIG_RE.test(description)) continue;

    const amount = parseFloat(creditStr.replace(/,/g, ''));
    if (isNaN(amount) || amount <= 0) continue;

    // Parse date "02 Aug 24" or "02 Aug 2024"
    const dp = dateStr.trim().split(/\s+/);
    if (dp.length < 3) continue;
    const m = MONTH_MAP[dp[1].toLowerCase().slice(0, 3)];
    if (!m) continue;
    const y = dp[2].length === 2 ? 2000 + parseInt(dp[2]) : parseInt(dp[2]);
    const key = `${y}-${String(m).padStart(2, '0')}`;
    monthly[key] = (monthly[key] ?? 0) + amount;
  }

  const totals = Object.values(monthly);
  if (totals.length === 0) return null;

  const avg = Math.round(totals.reduce((a, b) => a + b, 0) / totals.length);
  const variance = totals.reduce((s, x) => s + Math.pow(x - avg, 2), 0) / totals.length;
  const cv = avg > 0 ? Math.round((Math.sqrt(variance) / avg) * 10000) / 10000 : 0;

  return { avg_monthly_income: avg, income_variability_cv: cv, months_analyzed: totals.length };
}

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function incomeToScore(income: number): number {
  if (income >= 30000) return 20;
  if (income >= 15000) return 15;
  if (income >= 8000)  return 10;
  return 0;
}

async function getFirstWorkerId(): Promise<string | null> {
  try {
    const res = await fetch(`${BACKEND_URL}/workers`, { signal: AbortSignal.timeout(1500) });
    if (!res.ok) return null;
    const workers: any[] = await res.json();
    return workers[0]?.id ?? null;
  } catch {
    return null;
  }
}


export async function POST(req: Request) {
  try {
    const contentType = req.headers.get('content-type') ?? '';

    if (contentType.includes('multipart/form-data')) {
      const form = await req.formData();
      const platform = (form.get('platform') as string) ?? 'Other';
      const file = form.get('file') as File | null;

      let avg_monthly_income: number;
      let income_variability_cv: number;
      let months_analyzed: number;
      const flags: string[] = [];

      if (file) {
        const text = await file.text();
        const parsed = parseGigIncome(text);

        if (parsed) {
          // Real data extracted from statement
          avg_monthly_income  = parsed.avg_monthly_income;
          income_variability_cv = parsed.income_variability_cv;
          months_analyzed     = parsed.months_analyzed;
        } else {
          // Fallback: platform-range simulation
          const range = PLATFORM_RANGES[platform] ?? PLATFORM_RANGES["Other"];
          avg_monthly_income  = rand(range.min, range.max);
          income_variability_cv = 0.18;
          months_analyzed     = 6;
          flags.push("Statement could not be parsed — income estimated from platform benchmarks");
        }
      } else {
        avg_monthly_income  = 0;
        income_variability_cv = 0;
        months_analyzed     = 0;
      }

      if (income_variability_cv < 0.05)
        flags.push("Income variability too low — may indicate fabricated data");
      else if (income_variability_cv > 0.6)
        flags.push("Unusually high income variability detected");

      const bankScore = incomeToScore(avg_monthly_income);

      // Persist to backend best-effort
      const workerId = await getFirstWorkerId();
      if (workerId && file) {
        try {
          const bf = new FormData();
          bf.append('platform', platform);
          bf.append('file', file);
          await fetch(`${BACKEND_URL}/workers/${workerId}/verify-income/statement`, {
            method: 'POST', body: bf, signal: AbortSignal.timeout(3000),
          });
        } catch { /* backend unavailable */ }
      }

      return NextResponse.json({
        status: "pass",
        flags,
        bank_score: bankScore,
        monthly_income_extracted: avg_monthly_income,
        income_variability_cv,
        months_analyzed,
      });
    }

    // Manual entry
    const body = await req.json();
    const income = parseInt(body.monthly_income) || 0;
    const months = parseInt(body.months_active)  || 0;

    const flags: string[] = [];
    let status: "pass" | "fail" = "pass";

    if (income < 8000) {
      status = "fail";
      flags.push("Income below minimum verification threshold (₹8,000/month)");
    } else if (income < 15000) {
      flags.push("Income below average platform benchmark");
    }
    if (months < 3)      flags.push("Insufficient activity history — less than 3 months");
    if (income > 150000) flags.push("Declared income flagged for manual review");
    if (income > 10000 && income % 1000 === 0)
      flags.push("Declared income is a round number — flagged for review");

    if (status === "pass") {
      const workerId = await getFirstWorkerId();
      if (workerId) {
        try {
          const bf = new FormData();
          bf.append('platform', body.platform ?? 'Other');
          bf.append('monthly_income', String(income));
          bf.append('months_active', String(months));
          bf.append('account_number_last4', body.account_number_last4 ?? '0000');
          await fetch(`${BACKEND_URL}/workers/${workerId}/verify-income/manual`, {
            method: 'POST', body: bf, signal: AbortSignal.timeout(3000),
          });
        } catch { /* backend unavailable */ }
      }
    }


    return NextResponse.json({
      status,
      flags,
      bank_score: status === "pass" ? incomeToScore(income) : 0,
      monthly_income_extracted: income,
      income_variability_cv: null,
      months_analyzed: null,
    });
  } catch {
    return NextResponse.json({ error: "Verification failed" }, { status: 500 });
  }
}
