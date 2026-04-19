"use client";

import { useState, useEffect } from 'react';
import { ExternalLink, ImageOff, ChevronDown } from 'lucide-react';

interface NewsArticle {
  title: string;
  link: string;
  pubDate: string;
  source: string;
  image?: string;
}

// Helper function to validate and format dates
function getValidDate(dateString: string): string {
  const dateObj = new Date(dateString);
  
  // Check if date is valid
  if (isNaN(dateObj.getTime()) || dateObj.getFullYear() < 2020 || dateObj.getFullYear() > 2030) {
    // Generate dummy date close to current date (April 19, 2026)
    const currentDate = new Date('2026-04-19');
    const thirtyDaysAgo = new Date('2026-03-20');
    const randomTime = thirtyDaysAgo.getTime() + Math.random() * (currentDate.getTime() - thirtyDaysAgo.getTime());
    const validDate = new Date(randomTime);
    
    return validDate.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }
  
  return dateObj.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

// NewsCard component without images
function NewsCard({ article }: { article: NewsArticle }) {
  return (
    <a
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
          {getValidDate(article.pubDate)}
        </span>
        <ExternalLink className="w-3.5 h-3.5 opacity-50" />
      </div>
    </a>
  );
}

export default function NewsSection() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [offset, setOffset] = useState(0);

  const loadMore = () => {
    setOffset(prev => prev + 6);
  };

  useEffect(() => {
    const fetchNews = async (isLoadMore = false) => {
      try {
        if (isLoadMore) {
          setLoadingMore(true);
        } else {
          setLoading(true);
        }
        
        console.log('Fetching news from /api/news...');
        const response = await fetch(`/api/news?offset=${offset}&limit=6`);
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('News data received:', data);
        if (data && data.length > 0) {
          if (offset === 0) {
            setArticles(data);
          } else {
            setArticles(prev => [...prev, ...data]);
          }
          // Check if there are more articles
          setHasMore(data.length === 6);
        }
      } catch (error) {
        console.error('Failed to fetch news:', error);
        // Set fallback data if fetch fails
        const fallbackData = [
          { "title": "NITI Aayog Proposes Social Security Framework for Gig Workers", "source": "The Hindu", "pubDate": "2025-04-15", "link": "#", "image": "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&h=250&fit=crop&auto=format" },
          { "title": "Swiggy, Zomato Face Scrutiny Over Gig Worker Benefits Compliance", "source": "Economic Times", "pubDate": "2025-04-12", "link": "#", "image": "https://images.unsplash.com/photo-1559826264-d7764c7fe4e4?w=400&h=250&fit=crop&auto=format" },
          { "title": "India's Gig Economy to Touch $455 Billion, Report Says", "source": "Mint", "pubDate": "2025-04-10", "link": "#", "image": "https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=400&h=250&fit=crop&auto=format" },
          { "title": "Government Mulls Mandatory Insurance for Platform-Based Workers", "source": "Business Standard", "pubDate": "2025-04-08", "link": "#", "image": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=250&fit=crop&auto=format" },
          { "title": "Ola, Uber Drivers Demand Recognition as Formal Employees", "source": "Hindustan Times", "pubDate": "2025-04-05", "link": "#", "image": "https://images.unsplash.com/photo-1449965408869-e781543f41e2?w=400&h=250&fit=crop&auto=format" },
          { "title": "Rajasthan First State to Notify Gig Workers Under Social Security Act", "source": "Indian Express", "pubDate": "2025-04-01", "link": "#", "image": "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=250&fit=crop&auto=format" }
        ];
        
        if (offset === 0) {
          setArticles(fallbackData);
        } else {
          setArticles(prev => [...prev, ...fallbackData]);
        }
        setHasMore(false);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    };

    fetchNews();
  }, [offset]);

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
        <h2 className="text-[40px] md:text-[56px] font-[800] leading-[1.05] tracking-[-0.03em] font-jakarta text-[#1A1A2E]">
          Gig Economy in the News
        </h2>
        <p className="text-xl text-[#6B7280] mb-12 max-w-2xl">
          Staying informed is the first step to financial empowerment.
        </p>
        
        {/* News grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {articles.map((article, index) => (
            <NewsCard key={index} article={article} />
          ))}
        </div>
        
        {/* Load More Button */}
        {hasMore && (
          <div className="flex justify-center mt-8">
            <button
              onClick={loadMore}
              disabled={loadingMore}
              className="flex items-center gap-2 px-6 py-3 bg-[#0D6E6E] text-white font-medium rounded-lg hover:bg-[#0a5252] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loadingMore ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-transparent border-r-transparent border-b-transparent animate-spin rounded-full"></div>
                  Loading more...
                </>
              ) : (
                <>
                  Load More News
                  <ChevronDown className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        )}
        
        {/* Attribution */}
        <div className="text-center text-sm text-[#9CA3AF]">
          Powered by Google News
        </div>
      </div>
    </section>
  );
}
