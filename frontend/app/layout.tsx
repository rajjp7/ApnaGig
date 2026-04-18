import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Navbar from "@/components/ui/Navbar";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Toaster } from "sonner";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "ApnaGig | Decentralized Worker Identity",
  description: "A privacy-preserving portable identity for gig workers.",
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="scroll-smooth">
      <body className={`${inter.variable} font-sans antialiased min-h-screen bg-[#FAFAF9] dark:bg-[#0d0d0d] text-[#1A1A2E] dark:text-zinc-200 flex flex-col selection:bg-[#F5A623] selection:text-white overflow-x-hidden transition-colors duration-300`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange={false}>
          {/* Global noise overlay */}
          <div
            className="fixed inset-0 z-50 opacity-[0.03] pointer-events-none mix-blend-overlay"
            style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.8%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}
          />

          <Navbar />
          <div className="relative z-10 flex-1 flex flex-col">{children}</div>

          <Toaster
            position="bottom-right"
            className="font-sans"
            toastOptions={{
              style: { background: '#1A1A2E', border: '1px solid rgba(255,255,255,0.1)', color: '#FAFAF9' }
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
