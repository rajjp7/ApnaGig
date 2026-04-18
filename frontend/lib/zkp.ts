// Task 1.1: Define TypeScript Interfaces
export interface VerificationRule {
  target: string;
  operator: ">" | ">=" | "<" | "<=" | "==" | "!=";
  value: string | number | boolean;
}

export interface VerificationRequest {
  request_id: string;
  enterprise_name: string;
  rules: VerificationRule[];
}

export interface CryptographicReceipt {
  request_id: string;
  status: "VERIFIED" | "REJECTED";
  timestamp: string;
  proof_hash: string;
}

// Task 1.2: Implement the Object Navigator
export function getValueByPath(obj: any, path: string): any {
  if (!obj || !path) return undefined;
  return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined) ? acc[part] : undefined, obj);
}

// Task 1.3: Implement the Rule Evaluator
export function evaluateRules(localData: any, rules: VerificationRule[]): boolean {
  for (const rule of rules) {
    const actualValue = getValueByPath(localData, rule.target);
    
    if (actualValue === undefined) {
      return false; // If the required data field is missing, verification fails
    }

    switch (rule.operator) {
      case ">":
        if (!(actualValue > rule.value)) return false;
        break;
      case ">=":
        if (!(actualValue >= rule.value)) return false;
        break;
      case "<":
        if (!(actualValue < rule.value)) return false;
        break;
      case "<=":
        if (!(actualValue <= rule.value)) return false;
        break;
      case "==":
        // Use loose equality to allow string/number coercion if desired, or strict if preferred.
        // We'll use strict equality for safety, assuming types match.
        if (actualValue !== rule.value) return false;
        break;
      case "!=":
        if (actualValue === rule.value) return false;
        break;
      default:
        return false;
    }
  }
  return true;
}

// Task 1.4: Implement the Cryptographic Signer
export async function generateProofReceipt(requestId: string, isVerified: boolean, walletDid: string): Promise<CryptographicReceipt> {
  const status = isVerified ? "VERIFIED" : "REJECTED";
  const rawString = `${requestId}:${status}:${walletDid}`;
  
  const encoder = new TextEncoder();
  const data = encoder.encode(rawString);
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
  
  // Convert ArrayBuffer to hex string
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const proofHash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  
  return {
    request_id: requestId,
    status: status,
    timestamp: new Date().toISOString(),
    proof_hash: proofHash
  };
}
