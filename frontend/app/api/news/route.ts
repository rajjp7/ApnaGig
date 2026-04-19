import { NextResponse } from 'next/server';

interface NewsArticle {
  title: string;
  link: string;
  pubDate: string;
  source: string;
}

const fallbackNews: NewsArticle[] = [
  { "title": "NITI Aayog Proposes Social Security Framework for Gig Workers", "source": "The Hindu", "pubDate": "2025-04-15", "link": "#" },
  { "title": "Swiggy, Zomato Face Scrutiny Over Gig Worker Benefits Compliance", "source": "Economic Times", "pubDate": "2025-04-12", "link": "#" },
  { "title": "India's Gig Economy to Touch $455 Billion, Report Says", "source": "Mint", "pubDate": "2025-04-10", "link": "#" },
  { "title": "Government Mulls Mandatory Insurance for Platform-Based Workers", "source": "Business Standard", "pubDate": "2025-04-08", "link": "#" },
  { "title": "Ola, Uber Drivers Demand Recognition as Formal Employees", "source": "Hindustan Times", "pubDate": "2025-04-05", "link": "#" },
  { "title": "Rajasthan First State to Notify Gig Workers Under Social Security Act", "source": "Indian Express", "pubDate": "2025-04-01", "link": "#" }
];

export async function GET() {
  try {
    console.log('Attempting to fetch Google News RSS...');
    const response = await fetch('https://news.google.com/rss/search?q=gig+workers+india&hl=en-IN&gl=IN&ceid=IN:en', {
      next: { revalidate: 3600 }
    });

    if (!response.ok) {
      console.log(`Failed to fetch news: ${response.status}`);
      throw new Error(`Failed to fetch news: ${response.status}`);
    }

    const xmlText = await response.text();
    console.log('RSS feed length:', xmlText.length);
    
    // Parse XML using regex - updated patterns for Google News RSS
    const itemRegex = /<item>([\s\S]*?)<\/item>/g;
    const items = xmlText.match(itemRegex) || [];
    console.log('Found items:', items.length);

    if (items.length === 0) {
      console.log('No items found, checking XML structure...');
      console.log('First 500 chars:', xmlText.substring(0, 500));
      throw new Error('No items found in RSS feed');
    }

    const articles: NewsArticle[] = [];

    for (const item of items.slice(0, 6)) {
      // Try multiple regex patterns for title
      const titlePatterns = [
        /<title><!\[CDATA\[(.*?)\]\]><\/title>/,
        /<title>(.*?)<\/title>/,
        /<title[^>]*>(.*?)<\/title>/
      ];
      
      // Try multiple regex patterns for link
      const linkPatterns = [
        /<link>(.*?)<\/link>/,
        /<link[^>]*>(.*?)<\/link>/
      ];
      
      // Try multiple regex patterns for date
      const datePatterns = [
        /<pubDate>(.*?)<\/pubDate>/,
        /<pubDate[^>]*>(.*?)<\/pubDate>/
      ];
      
      // Try multiple regex patterns for source
      const sourcePatterns = [
        /<source>(.*?)<\/source>/,
        /<source[^>]*>(.*?)<\/source>/
      ];

      let title = '';
      let link = '';
      let pubDate = new Date().toISOString();
      let source = 'Unknown Source';

      // Extract title
      for (const pattern of titlePatterns) {
        const match = item.match(pattern);
        if (match && match[1]) {
          title = match[1].trim().replace(/^<!\[CDATA\[|\]\]>$/g, '');
          break;
        }
      }

      // Extract link
      for (const pattern of linkPatterns) {
        const match = item.match(pattern);
        if (match && match[1]) {
          link = match[1].trim();
          break;
        }
      }

      // Extract date
      for (const pattern of datePatterns) {
        const match = item.match(pattern);
        if (match && match[1]) {
          pubDate = match[1].trim();
          break;
        }
      }

      // Extract source
      for (const pattern of sourcePatterns) {
        const match = item.match(pattern);
        if (match && match[1]) {
          source = match[1].trim().replace(/^<!\[CDATA\[|\]\]>$/g, '');
          break;
        }
      }

      if (title && link) {
        // Format date to YYYY-MM-DD
        const dateObj = new Date(pubDate);
        const formattedDate = dateObj.toLocaleDateString('en-IN', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit'
        }).replace(/\//g, '-');

        articles.push({
          title,
          link,
          pubDate: formattedDate,
          source
        });
      }
    }

    console.log('Successfully parsed articles:', articles.length);
    return NextResponse.json(articles);
  } catch (error) {
    console.error('News API Error:', error);
    console.log('Returning fallback news data');
    return NextResponse.json(fallbackNews);
  }
}
