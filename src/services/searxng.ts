import axios from 'axios';
import { safeAsync, tap } from '../utils/functional';
import { ResearchQuery, SearchResult } from '../types';

export class SearXNGService {
  private readonly endpoint: string;
  private readonly timeout: number = 30000;

  constructor(endpoint: string, timeout: number = 30000) {
    this.endpoint = endpoint;
    this.timeout = timeout;
  }

  async search(query: ResearchQuery): Promise<{ success: boolean; data?: SearchResult[]; error?: Error }> {
    return safeAsync(() => this.performSearch(query))
      .then(result => {
        if (result.success) {
          console.log(`Found ${result.data!.length} search results`);
        }
        return result;
      });
  }

  private async performSearch(query: ResearchQuery): Promise<SearchResult[]> {
    const searchParams = new URLSearchParams({
      q: query.query,
      format: 'json',
      language: query.language || 'en',
      categories: 'general',
      time_range: query.timeRange || 'all'
    });

    if (query.safeSearch) {
      searchParams.set('safesearch', query.safeSearch);
    }

    const url = `${this.endpoint}?${searchParams.toString()}`;

    try {
      const response = await axios.get(url, {
        timeout: this.timeout,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; VibeResearch/1.0)',
          'Accept': 'application/json'
        }
      });

      const results = response.data?.results || [];
      
      return results.map(this.transformSearchResult).filter(Boolean);
    } catch (error) {
      console.error('SearXNG search error:', error);
      return [];
    }
  }

  private transformSearchResult = (result: any): SearchResult => ({
    title: result.title || 'No Title',
    url: result.url || '',
    snippet: result.content || result.snippet || 'No content available',
    source: result.source || 'Unknown',
    relevanceScore: this.calculateRelevanceScore(result)
  });

  private calculateRelevanceScore(result: any): number {
    // Simple relevance scoring based on various factors
    let score = 0.5; // Base score

    // Boost for title relevance (simple keyword matching)
    if (result.title && result.query) {
      const titleLower = result.title.toLowerCase();
      const queryLower = result.query.toLowerCase();
      
      if (titleLower.includes(queryLower)) {
        score += 0.2;
      }
    }

    // Boost for domain authority (simplified)
    const domain = this.extractDomain(result.url);
    if (domain) {
      const authoritativeDomains = ['wikipedia.org', 'github.com', 'stackoverflow.com'];
      if (authoritativeDomains.includes(domain)) {
        score += 0.2;
      }
    }

    return Math.min(score, 1.0);
  }

  private extractDomain(url: string): string | null {
    try {
      const urlObj = new URL(url);
      return urlObj.hostname.replace('www.', '');
    } catch {
      return null;
    }
  }

  async searchWithRetry(query: ResearchQuery, retries: number = 3): Promise<SearchResult[]> {
    return safeAsync(() => this.performSearch(query))
      .then(result => {
        if (result.success) {
          console.log(`Retry search completed with ${result.data!.length} results`);
        }
        return result.success ? result.data! : [];
      });
  }
}

// Factory function for creating SearXNG service
export const createSearXNGService = (endpoint: string, timeout?: number) =>
  new SearXNGService(endpoint, timeout);
