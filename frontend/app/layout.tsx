import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans, DM_Mono } from "next/font/google";
import Navbar from "@/components/ui/Navbar";
import { Toaster } from "sonner";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-inter" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-jakarta" });
const dmMono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-dm-mono" });

export const metadata: Metadata = {
  title: "SYN3RGY | Build Your Portable Digital Profile",
  description: "A secure, verified digital identity and credential platform for gig workers.",
  manifest: "/manifest.json",
  themeColor: "#F9F7F4",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${inter.variable} ${jakarta.variable} ${dmMono.variable} font-sans antialiased min-h-screen bg-[#F9F7F4] text-[#1A1A2E] flex flex-col selection:bg-[#F5A623] selection:text-[#1A1A2E] overflow-x-hidden`}>
        <Navbar />
        <div className="relative z-10 flex-1 flex flex-col">{children}</div>

        <Toaster position="bottom-right" className="font-sans" toastOptions={{
          style: { background: '#FFFFFF', border: '1px solid #E5E7EB', color: '#1A1A2E', boxShadow: '0 2px 16px rgba(0,0,0,0.06)' }
        }} />
      </body>
    </html>
  );
}
