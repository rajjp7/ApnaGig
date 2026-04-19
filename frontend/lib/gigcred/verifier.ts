import { ethers } from "ethers";
import { computePayloadHash } from "@/lib/gigcred/hasher";
import type { GigCredCertificate } from "@/lib/gigcred/schema";

export type VerifyStatus = "valid" | "tampered" | "invalid_sig" | "invalid_format";

export type VerifyCertificateResult =
  | {
      valid: true;
      status: "valid";
      signer: string;
      tasks_count: number;
      issued_at: string;
    }
  | {
      valid: false;
      status: Exclude<VerifyStatus, "valid">;
      reason: string;
    };

function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

export function verifyCertificate(cert: unknown): VerifyCertificateResult {
  if (!isRecord(cert)) {
    return { valid: false, status: "invalid_format", reason: "Certificate is not a JSON object" };
  }
  if (cert.file_format !== "gigcred") {
    return { valid: false, status: "invalid_format", reason: 'file_format must be "gigcred"' };
  }
  if (cert.spec_version !== "1.0.0") {
    return {
      valid: false,
      status: "invalid_format",
      reason: `Unsupported spec_version: ${String(cert.spec_version)}`,
    };
  }

  const c = cert as unknown as GigCredCertificate;
  if (!c.attestation?.domain || !c.attestation?.types || !c.attestation?.signature) {
    return { valid: false, status: "invalid_format", reason: "Missing attestation fields" };
  }
  if (!c.worker?.ethereum_address) {
    return { valid: false, status: "invalid_format", reason: "Missing worker identity" };
  }

  const recomputed = computePayloadHash(c.disclosure_policy, c.tasks);
  if (recomputed.toLowerCase() !== String(c.attestation.payload_hash).toLowerCase()) {
    return {
      valid: false,
      status: "tampered",
      reason: "Payload hash mismatch — file may be tampered",
    };
  }

  const domain = c.attestation.domain as ethers.TypedDataDomain;
  const types = { GigCredCertificate: c.attestation.types.GigCredCertificate };
  const message = {
    certificate_id: c.certificate_id,
    worker_id: c.worker.id,
    issued_at: c.issued_at,
    payload_hash: c.attestation.payload_hash,
  };

  let recovered: string;
  try {
    recovered = ethers.utils.verifyTypedData(
      domain,
      types,
      message,
      c.attestation.signature
    );
  } catch {
    return { valid: false, status: "invalid_sig", reason: "Could not recover signer from signature" };
  }

  if (recovered.toLowerCase() !== c.worker.ethereum_address.toLowerCase()) {
    return {
      valid: false,
      status: "invalid_sig",
      reason: "Signature signer does not match worker address",
    };
  }

  return {
    valid: true,
    status: "valid",
    signer: recovered,
    tasks_count: c.tasks.length,
    issued_at: c.issued_at,
  };
}
