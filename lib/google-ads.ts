
import { GoogleAdsApi, enums } from 'google-ads-api';

// Initialize Google Ads API client
function getGoogleAdsClient() {
  const client = new GoogleAdsApi({
    client_id: process.env.GOOGLE_ADS_CLIENT_ID!,
    client_secret: process.env.GOOGLE_ADS_CLIENT_SECRET!,
    developer_token: process.env.GOOGLE_ADS_DEVELOPER_TOKEN!,
  });

  const customer = client.Customer({
    customer_id: process.env.GOOGLE_ADS_CUSTOMER_ID!,
    refresh_token: process.env.GOOGLE_ADS_REFRESH_TOKEN!,
  });

  return customer;
}

export interface RelatedKeyword {
  keyword: string;
  searchVolume: string;
  competition: string;
  cpc: string;
}

export interface KeywordMetrics {
  searchVolume: string;
  competition: string;
  cpc: string;
  trend: string;
  clickCount?: string;
  searchIntent?: string;
  deviceMobile?: string;
  deviceDesktop?: string;
  difficulty?: string;
  relatedKeywords?: RelatedKeyword[];
}

/**
 * Get keyword metrics from Google Keyword Planner
 */
export async function getKeywordMetrics(keyword: string): Promise<KeywordMetrics | null> {
  try {
    const customer = getGoogleAdsClient();

    // Generate keyword ideas using Google Keyword Planner
    const keywordIdeas = await customer.keywordPlanIdeas.generateKeywordIdeas({
      customer_id: process.env.GOOGLE_ADS_CUSTOMER_ID!,
      language: 'languageConstants/1001', // German
      geo_target_constants: ['geoTargetConstants/2276'], // Germany
      include_adult_keywords: false,
      keyword_plan_network: enums.KeywordPlanNetwork.GOOGLE_SEARCH,
      keyword_seed: {
        keywords: [keyword],
      },
    } as any);

    // Find the exact match for our keyword or use the first result
    let keywordData = keywordIdeas.results?.[0];
    
    if (keywordIdeas.results && keywordIdeas.results.length > 0) {
      // Try to find exact match
      const exactMatch = keywordIdeas.results.find(
        (result: any) => result.text?.toLowerCase() === keyword.toLowerCase()
      );
      if (exactMatch) {
        keywordData = exactMatch;
      }
    }

    if (!keywordData) {
      console.error('No keyword data found for:', keyword);
      return null;
    }

    // Extract metrics
    const metrics = keywordData.keyword_idea_metrics;
    
    // Average monthly searches
    const avgMonthlySearches = metrics?.avg_monthly_searches || 0;
    const searchVolume = avgMonthlySearches >= 1000 
      ? `~${(avgMonthlySearches / 1000).toFixed(1)}K` 
      : `~${avgMonthlySearches}`;

    // Competition level (LOW, MEDIUM, HIGH)
    let competitionLevel = metrics?.competition || 'UNSPECIFIED';
    let competitionPercent = '50%'; // Default
    
    if (competitionLevel === 'LOW') {
      competitionPercent = '25%';
    } else if (competitionLevel === 'MEDIUM') {
      competitionPercent = '50%';
    } else if (competitionLevel === 'HIGH') {
      competitionPercent = '75%';
    }

    // CPC (Cost per click) - convert from micros to euros
    const lowTopOfPageBid = metrics?.low_top_of_page_bid_micros || 0;
    const highTopOfPageBid = metrics?.high_top_of_page_bid_micros || 0;
    
    const lowCpc = (lowTopOfPageBid / 1000000).toFixed(2);
    const highCpc = (highTopOfPageBid / 1000000).toFixed(2);
    
    const cpc = lowTopOfPageBid && highTopOfPageBid
      ? `€${lowCpc}-€${highCpc}`
      : lowTopOfPageBid
      ? `~€${lowCpc}`
      : '€0.00';

    // Trend calculation based on monthly search volumes
    const monthlySearches = metrics?.monthly_search_volumes || [];
    let trend = 'Stabil';
    
    if (monthlySearches.length >= 3) {
      const recentMonths = monthlySearches.slice(-3);
      const olderMonths = monthlySearches.slice(-6, -3);
      
      const recentAvg = recentMonths.reduce((sum: number, m: any) => sum + (m.monthly_searches || 0), 0) / recentMonths.length;
      const olderAvg = olderMonths.length > 0 
        ? olderMonths.reduce((sum: number, m: any) => sum + (m.monthly_searches || 0), 0) / olderMonths.length
        : recentAvg;
      
      if (recentAvg > olderAvg * 1.2) {
        trend = 'Steigend';
      } else if (recentAvg < olderAvg * 0.8) {
        trend = 'Fallend';
      }
    }

    // Estimate click count (typically 20-40% of search volume for organic results)
    const clickRate = 0.30; // 30% average click-through rate
    const estimatedClicks = Math.round(avgMonthlySearches * clickRate);
    const clickCount = estimatedClicks >= 1000 
      ? `~${(estimatedClicks / 1000).toFixed(1)}K` 
      : `~${estimatedClicks}`;

    // Estimate difficulty based on competition and CPC
    let difficulty = 'Mittel';
    const avgCpc = (parseFloat(lowCpc) + parseFloat(highCpc)) / 2;
    
    if (competitionLevel === 'HIGH' || avgCpc > 2) {
      difficulty = 'Schwer';
    } else if (competitionLevel === 'LOW' && avgCpc < 0.5) {
      difficulty = 'Leicht';
    }

    // Estimate search intent based on keyword characteristics
    let searchIntent = 'Informational';
    const lowerKeyword = keyword.toLowerCase();
    
    if (lowerKeyword.includes('kaufen') || lowerKeyword.includes('preis') || lowerKeyword.includes('shop')) {
      searchIntent = 'Transactional';
    } else if (lowerKeyword.includes('vergleich') || lowerKeyword.includes('test') || lowerKeyword.includes('beste')) {
      searchIntent = 'Commercial';
    } else if (lowerKeyword.includes('wie') || lowerKeyword.includes('was') || lowerKeyword.includes('warum')) {
      searchIntent = 'Informational';
    }

    // Estimate device distribution (typical German market data)
    const deviceMobile = '65%';
    const deviceDesktop = '35%';

    // Extract related keywords (top 15 suggestions excluding the main keyword)
    const relatedKeywords: RelatedKeyword[] = [];
    if (keywordIdeas.results && keywordIdeas.results.length > 1) {
      const otherKeywords = keywordIdeas.results
        .filter((result: any) => result.text?.toLowerCase() !== keyword.toLowerCase())
        .slice(0, 15);
      
      for (const relatedResult of otherKeywords) {
        const relatedMetrics = relatedResult.keyword_idea_metrics;
        const relatedAvgSearches = relatedMetrics?.avg_monthly_searches || 0;
        const relatedSearchVolume = relatedAvgSearches >= 1000 
          ? `~${(relatedAvgSearches / 1000).toFixed(1)}K` 
          : `~${relatedAvgSearches}`;
        
        let relatedCompetition = relatedMetrics?.competition || 'UNSPECIFIED';
        let relatedCompetitionPercent = '50%';
        if (relatedCompetition === 'LOW') {
          relatedCompetitionPercent = '25%';
        } else if (relatedCompetition === 'MEDIUM') {
          relatedCompetitionPercent = '50%';
        } else if (relatedCompetition === 'HIGH') {
          relatedCompetitionPercent = '75%';
        }
        
        const relatedLowCpc = (relatedMetrics?.low_top_of_page_bid_micros || 0) / 1000000;
        const relatedHighCpc = (relatedMetrics?.high_top_of_page_bid_micros || 0) / 1000000;
        const relatedCpc = relatedLowCpc && relatedHighCpc
          ? `€${relatedLowCpc.toFixed(2)}-€${relatedHighCpc.toFixed(2)}`
          : relatedLowCpc
          ? `~€${relatedLowCpc.toFixed(2)}`
          : '€0.00';
        
        relatedKeywords.push({
          keyword: relatedResult.text || '',
          searchVolume: relatedSearchVolume,
          competition: relatedCompetitionPercent,
          cpc: relatedCpc
        });
      }
    }

    return {
      searchVolume,
      competition: competitionPercent,
      cpc,
      trend,
      clickCount,
      searchIntent,
      deviceMobile,
      deviceDesktop,
      difficulty,
      relatedKeywords: relatedKeywords.length > 0 ? relatedKeywords : undefined
    };

  } catch (error) {
    console.error('Error fetching Google Ads keyword data:', error);
    return null;
  }
}
