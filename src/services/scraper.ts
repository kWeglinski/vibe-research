
import axios from 'axios';
import * as cheerio from 'cheerio';
import { JSDOM } from 'jsdom';
import { safeAsync, retry, tap } from '../utils/functional';
import { ScrapedContent } from '../types';

export class WebScraper {
  private readonly timeout: number = 30000;
  private readonly maxContentLength: number = 50000;

  constructor(timeout: number = 30000, maxContentLength: number = 50000) {
    this.timeout = timeout;
    this.maxContentLength = maxContentLength;
  }

  async scrape(url: string): Promise<{ success: boolean; data?: ScrapedContent; error?: Error }> {
    return safeAsync(() => this.performScraping(url))
      .then(result => {
        if (result.success) {
          console.log(`Successfully scraped: ${result.data!.title}`);
        }
        return result;
      });
  }

  async scrapeMultiple(urls: string[]): Promise<{ success: boolean; data?: ScrapedContent[]; error?: Error }> {
    return safeAsync(() => Promise.all(urls.map(url => this.performScraping(url))))
      .then(result => {
        if (result.success) {
          console.log(`Scraped ${result.data!.length} pages`);
        }
        return result;
      });
  }

  private async performScraping(url: string): Promise<ScrapedContent> {
    try {
      // Fetch the page content
      const response = await axios.get(url, {
        timeout: this.timeout,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; VibeResearch/1.0)',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.5',
          'Accept-Encoding': 'gzip, deflate',
          'Connection': 'keep-alive'
        }
      });

      const html = response.data;
      
      // Parse with Cheerio for DOM manipulation
      const $ = cheerio.load(html);
      
      // Extract metadata
      const title = this.extractTitle($, url);
      const extractedText = this.extractMainContent($);
      
      // Clean and limit content
      const cleanContent = this.cleanText(extractedText).substring(0, this.maxContentLength);
      
      return {
        url,
        title,
        content: html.substring(0, this.maxContentLength),
        extractedText: cleanContent,
        metadata: {
          wordCount: this.countWords(cleanContent),
          extractionTime: new Date(),
          success: true
        }
      };
    } catch (error) {
      console.error(`Scraping error for ${url}:`, error);
      
      return {
        url,
        title: 'Failed to scrape',
        content: '',
        extractedText: '',
        metadata: {
          wordCount: 0,
          extractionTime: new Date(),
          success: false
        }
      };
    }
  }

  private extractTitle($: cheerio.CheerioAPI, url: string): string {
    // Try multiple sources for title
    const titleSelectors = [
      'title',
      'h1',
      'meta[property="og:title"]',
      '.article-title',
      '.post-title',
      'h2'
    ];

    for (const selector of titleSelectors) {
      const element = $(selector).first();
      if (element.length > 0) {
        const title = element.text().trim();
        if (title && title.length > 0) {
          return title;
        }
      }
    }

    // Fallback: extract from URL
    try {
      const urlObj = new URL(url);
      return urlObj.hostname.replace('www.', '');
    } catch {
      return 'Unknown Title';
    }
  }

  private extractMainContent($: cheerio.CheerioAPI): string {
    // Remove unwanted elements
    const unwantedSelectors = [
      'nav', 'header', 'footer', '.sidebar', '.menu', 
      'navigation', '.ads', '.advertisement', '.comments',
      'script', 'style', '[class*="ad"]', '[id*="ad"]'
    ];

    // Remove unwanted elements
    unwantedSelectors.forEach(selector => {
      $(selector).remove();
    });

    // Try to find main content area
    const contentSelectors = [
      'article', '.content', '.main-content', '.post-content',
      '.entry-content', '#content', '[role="main"]'
    ];

    let mainContent = '';
    
    for (const selector of contentSelectors) {
      const element = $(selector).first();
      if (element.length > 0) {
        mainContent = element.text().trim();
        if (mainContent && mainContent.length > 10) {
          break;
        }
      }
    }

    // If no main content found, get body text
    if (!mainContent) {
      mainContent = $('body').text().trim();
    }

    return mainContent;
  }

  private cleanText(text: string): string {
    return text
      .replace(/\s+/g, ' ') // Multiple spaces to single space
      .replace(/\n\s*\n/g, '\n\n') // Multiple newlines to double newline
      .trim();
  }

  private countWords(text: string): number {
    return text.trim().split(/\s+/).filter(word => word.length > 0).length;
  }

  async scrapeWithRetry(url: string, retries: number = 3): Promise<ScrapedContent> {
    return retry(() => this.performScraping(url), retries);
  }

  async scrapeBatch(urls: string[], batchSize: number = 5): Promise<ScrapedContent[]> {
    const batches: string[][] = [];
    
    for (let i = 0; i < urls.length; i += batchSize) {
      batches.push(urls.slice(i, i + batchSize));
    }
    
    const results: ScrapedContent[] = [];
    
    for (const batch of batches) {
      const batchResults = await Promise.all(batch.map(url => this.performScraping(url)));
      results.push(...batchResults);
    }
    
    return results;
  }

  // Extract structured data from page (JSON-LD, microdata)
  async extractStructuredData(url: string): Promise<any[]> {
    try {
      const response = await axios.get(url, {
        timeout: this.timeout,
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; VibeResearch/1.0)' }
      });

      const $ = cheerio.load(response.data);
      const structuredData: any[] = [];

      // Extract JSON-LD
      const jsonLdScripts = $('script[type="application/ld+json"]');
      
      jsonLdScripts.each((_, element) => {
        try {
          const jsonData = JSON.parse($(element).text());
          structuredData.push(jsonData);
        } catch (error) {
          console.warn('Failed to parse JSON-LD:', error);
        }
      });

      return structuredData;
    } catch (error) {
      console.error('Structured data extraction error:', error);
      return [];
    }
  }
}

// Factory function for creating WebScraper
export const createWebScraper = (timeout?: number, maxContentLength?: number) =>
  new WebScraper(timeout, maxContentLength);

