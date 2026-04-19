/**
 * Worker-side verification receipt generation (predicates → evaluated results + proof hash).
 * Phase 3 — pass only predicates that should be included in the cryptographic proof.
 */

export type VaultClaims = Record<string, number | boolean | null>;

export interface WalletPredicateInput {
  credential_type: string;
  operator: string;
  value?: number | boolean | number[] | null;
}

export interface PredicateResultRow {
  credential_type: string;
  operator: string;
  threshold: number | boolean | number[] | null;
  satisfied: boolean;
}

export interface WalletVerificationReceipt {
  session_id: string;
  overall_result: boolean;
  predicate_results: PredicateResultRow[];
  proof_signature: string;
  verified_at: string;
  proof_expires_at: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function extractClaimsFromVault(vault: any): VaultClaims {
  const stats = vault?.aggregated_stats ?? {};
  const platforms = vault?.platforms ?? {};

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const platformValues = Object.values<any>(platforms);
  const incomeValues = platformValues
    .filter((p) => p.verified_income > 0)
    .map((p) => p.verified_income as number);
  const avgIncome =
    incomeValues.length > 0
      ? Math.round(incomeValues.reduce((a, b) => a + b, 0) / incomeValues.length)
      : 0;

  const globalRating = stats.global_rating ?? 0;
  const hasVC = !!(vault?.verifiable_credential?.id);

  return {
    income: avgIncome,
    platform_rating: globalRating,
    kyc: hasVC,
    court_records: false,
    eshram_vintage: stats.months_active ?? 0,
    total_trips: stats.lifetime_trips ?? 0,
    credit_score: null,
  };
}

export function evaluatePredicate(
  value: number | boolean | null,
  operator: string,
  threshold: number | boolean | number[] | null
): boolean {
  if (value === null || value === undefined) return false;
  switch (operator) {
    case "gte":
      return (value as number) >= (threshold as number);
    case "gt":
      return (value as number) > (threshold as number);
    case "lte":
      return (value as number) <= (threshold as number);
    case "lt":
      return (value as number) < (threshold as number);
    case "eq":
      return value === threshold;
    case "between":
      return Array.isArray(threshold)
        ? (value as number) >= threshold[0] && (value as number) <= threshold[1]
        : false;
    case "exists":
      return !!value;
    default:
      return false;
  }
}

export async function buildProofHash(sessionId: string, results: object[]): Promise<string> {
  const raw = JSON.stringify({ session_id: sessionId, results, ts: Date.now() });
  const buf = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Build the wallet receipt from the allowed predicate list only (privacy-filtered).
 */
export async function generateVerificationReceiptFromPredicates(opts: {
  sessionId: string;
  predicates: WalletPredicateInput[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  vault: any;
  ttlHours: number;
}): Promise<WalletVerificationReceipt> {
  const claims = opts.vault ? extractClaimsFromVault(opts.vault) : {};

  const predicateResults: PredicateResultRow[] = opts.predicates.map((p) => {
    const threshold = (p.value ?? null) as number | boolean | number[] | null;
    return {
      credential_type: p.credential_type,
      operator: p.operator,
      threshold,
      satisfied: evaluatePredicate(claims[p.credential_type] ?? null, p.operator, threshold),
    };
  });

  const overallResult = predicateResults.every((r) => r.satisfied);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + opts.ttlHours * 3_600_000);
  const proofSig = await buildProofHash(opts.sessionId, predicateResults);

  return {
    session_id: opts.sessionId,
    overall_result: overallResult,
    predicate_results: predicateResults,
    proof_signature: proofSig,
    verified_at: now.toISOString(),
    proof_expires_at: expiresAt.toISOString(),
  };
}
