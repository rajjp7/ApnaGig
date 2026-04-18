import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Navbar from "@/components/ui/Navbar";
import { Toaster } from "sonner";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "SYN3RGY | Personal Identity Datastore",
  description: "A minimal, privacy-preserving identity vault.",
  manifest: "/manifest.json",
  themeColor: "#000000",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body className={`${inter.variable} font-sans antialiased min-h-screen bg-[#050505] text-zinc-300 flex flex-col selection:bg-[#fef08a] selection:text-black overflow-x-hidden`}>
        <div
          className="fixed inset-0 z-50 opacity-[0.04] pointer-events-none mix-blend-overlay"
          style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.8%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}
        />
        <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[#fef08a] opacity-[0.02] blur-[150px] pointer-events-none rounded-full" />

        <Navbar />
        <div className="relative z-10 flex-1 flex flex-col">{children}</div>

        <Toaster theme="dark" position="bottom-right" className="font-sans" toastOptions={{
          style: { background: '#0a0a0a', border: '1px solid rgba(254,240,138,0.2)', color: '#fff' }
        }} />
      </body>
    </html>
  );
}
