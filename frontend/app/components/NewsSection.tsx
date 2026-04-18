"use client";

import { useState, useEffect } from 'react';
import { ExternalLink } from 'lucide-react';

interface NewsArticle {
  title: string;
  link: string;
  pubDate: string;
  source: string;
}

export default function NewsSection() {
  const [articles, setArticles] = useState<NewsArticle[]>([
    { "title": "NITI Aayog Proposes Social Security Framework for Gig Workers", "source": "The Hindu", "pubDate": "2025-04-15", "link": "#" },
    { "title": "Swiggy, Zomato Face Scrutiny Over Gig Worker Benefits Compliance", "source": "Economic Times", "pubDate": "2025-04-12", "link": "#" },
    { "title": "India's Gig Economy to Touch $455 Billion, Report Says", "source": "Mint", "pubDate": "2025-04-10", "link": "#" },
    { "title": "Government Mulls Mandatory Insurance for Platform-Based Workers", "source": "Business Standard", "pubDate": "2025-04-08", "link": "#" },
    { "title": "Ola, Uber Drivers Demand Recognition as Formal Employees", "source": "Hindustan Times", "pubDate": "2025-04-05", "link": "#" },
    { "title": "Rajasthan First State to Notify Gig Workers Under Social Security Act", "source": "Indian Express", "pubDate": "2025-04-01", "link": "#" }
  ]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        console.log('Fetching news from /api/news...');
        const response = await fetch('/api/news');
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('News data received:', data);
        if (data && data.length > 0) {
          setArticles(data);
        }
      } catch (error) {
        console.error('Failed to fetch news:', error);
        // Keep the default fallback data
      }
    };

    fetchNews();
  }, []);

  if (loading) {
    return (
      <section className="w-full py-32 bg-[#FAFAF9]">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-12">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-2 h-2 bg-[#22C55E] rounded-full animate-pulse"></div>
            <span className="text-[#0D6E6E] font-bold text-[11px] tracking-widest uppercase">LIVE UPDATES</span>
          </div>
          <h2 className="text-[40px] md:text-[56px] font-[800] leading-[1.05] tracking-[-0.03em] font-jakarta text-[#1A1A2E] mb-6">
            Gig Economy in the News
          </h2>
          <p className="text-xl text-[#6B7280] mb-12 max-w-2xl">
            Staying informed is the first step to financial empowerment.
          </p>
          
          {/* Loading skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white border border-gray-200 rounded-xl p-6 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-20 mb-3"></div>
                <div className="h-6 bg-gray-200 rounded w-full mb-2"></div>
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-24"></div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full py-32 bg-[#FAFAF9]">
      <div className="max-w-[1200px] mx-auto px-6 lg:px-12">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-2 h-2 bg-[#22C55E] rounded-full animate-pulse"></div>
          <span className="text-[#0D6E6E] font-bold text-[11px] tracking-widest uppercase">LIVE UPDATES</span>
        </div>
        <h2 className="text-[40px] md:text-[56px] font-[800] leading-[1.05] tracking-[-0.03em] font-jakarta text-[#1A1A2E] mb-6">
          Gig Economy in the News
        </h2>
        <p className="text-xl text-[#6B7280] mb-12 max-w-2xl">
          Staying informed is the first step to financial empowerment.
        </p>
        
        {/* News grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {articles.map((article, index) => (
            <a
              key={index}
              href={article.link}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-white border border-gray-200 rounded-xl p-6 hover:translate-y-[-3px] hover:shadow-lg hover:shadow-[#0D6E6E]/20 transition-all duration-300 border-l-2 border-l-[#0D6E6E] block"
            >
              <div className="text-[#0D6E6E] text-[10px] font-bold uppercase tracking-widest mb-3">
                {article.source}
              </div>
              <h3 className="font-bold text-[#1A1A2E] text-lg mb-4 line-clamp-2 leading-tight group-hover:text-[#0D6E6E] transition-colors">
                {article.title}
              </h3>
              <div className="flex items-center gap-2 text-sm text-[#6B7280]">
                <span>
                  {new Date(article.pubDate).toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  })}
                </span>
                <ExternalLink className="w-3.5 h-3.5 opacity-50" />
              </div>
            </a>
          ))}
        </div>
        
        {/* Attribution */}
        <div className="text-center text-sm text-[#9CA3AF]">
          Powered by Google News
        </div>
      </div>
    </section>
  );
}
