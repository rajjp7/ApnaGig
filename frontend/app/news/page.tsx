import NewsSection from "@/app/components/NewsSection";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Latest News - ApnaGig",
  description: "Stay updated with the latest news about India's gig economy and gig workers.",
};

export default function NewsPage() {
  return (
    <main className="w-full flex flex-col font-inter overflow-x-hidden bg-[#FAFAF9] text-[#1A1A2E] min-h-screen">
      <NewsSection />
    </main>
  );
}
