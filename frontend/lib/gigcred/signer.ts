import { ethers } from "ethers";
import type { GigCredCertificate } from "@/lib/gigcred/schema";

export async function signCertificate(
  cert: GigCredCertificate,
  ethereum: ethers.providers.ExternalProvider
): Promise<GigCredCertificate> {
  const provider = new ethers.providers.Web3Provider(ethereum as ethers.providers.ExternalProvider);
  await provider.send("eth_requestAccounts", []);
  const signer = provider.getSigner();
  const network = await provider.getNetwork();
  const chainId = network.chainId;

  const domain = {
    ...cert.attestation.domain,
    chainId,
  };

  const types = {
    GigCredCertificate: cert.attestation.types.GigCredCertificate,
  };

  const message = {
    certificate_id: cert.certificate_id,
    worker_id: cert.worker.id,
    issued_at: cert.issued_at,
    payload_hash: cert.attestation.payload_hash,
  };

  const signature = await signer._signTypedData(domain, types, message);
  const signer_address = await signer.getAddress();

  return {
    ...cert,
    worker: {
      ...cert.worker,
      ethereum_address: ethers.utils.getAddress(signer_address),
    },
    attestation: {
      ...cert.attestation,
      chain_id: chainId,
      domain,
      message: {
        certificate_id: cert.certificate_id,
        worker_id: cert.worker.id,
        issued_at: cert.issued_at,
        payload_hash: cert.attestation.payload_hash,
      },
      signature,
      signer_address: ethers.utils.getAddress(signer_address),
    },
  };
}
