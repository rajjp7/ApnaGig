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
      <body className={`${inter.variable} font-sans antialiased min-h-screen bg-black text-zinc-100 flex flex-col`}>
        <Navbar />
        {children}
        <Toaster theme="dark" position="bottom-right" className="font-sans" toastOptions={{
          style: { background: '#000', border: '1px solid #27272a', color: '#fff' }
        }} />
      </body>
    </html>
  );
}
