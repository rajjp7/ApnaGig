import type { GigCredCertificate } from "@/lib/gigcred/schema";

export function exportAsGigcred(cert: GigCredCertificate): void {
  const json = JSON.stringify(cert, null, 2);
  const blob = new Blob([json], { type: "application/x-gigcred+json" });
  const url = URL.createObjectURL(blob);

  const safeId = cert.worker.id.replace(/[^a-zA-Z0-9-]/g, "_");
  const a = document.createElement("a");
  a.href = url;
  a.download = `certificate_${safeId}_${Date.now()}.gigcred`;
  a.rel = "noopener";
  a.click();

  URL.revokeObjectURL(url);
}
