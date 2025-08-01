




import { safeAsync, retry, tap, uniqueBy, sortBy } from '../utils/functional';
import { ContextManager } from '../utils/context';
import { SearXNGService, createSearXNGService } from './searxng';
import { WebScraper, createWebScraper } from './scraper';
import {
  ResearchQuery,
  SearchResult,
  ScrapedContent,
  ResearchSession,
  ResearchConfig
} from '../types';

export class DeepResearchTool {
  private searxngService: SearXNGService;
  private scraper: WebScraper;
  private contextManager: ContextManager;
  private config: ResearchConfig;

  constructor(config: ResearchConfig) {
    this.config = config;
    this.searxngService = createSearXNGService(config.searxngEndpoint);
    this.scraper = createWebScraper();
    
    // Initialize context manager with configured window size
    this.contextManager = new ContextManager({
      maxTokens: config.contextWindow.maxTokens
    });
  }

  async conductResearch(query: ResearchQuery): Promise<{ success: boolean; data?: ResearchSession; error?: Error }> {
    const sessionId = this.generateSessionId();
    
    try {
      const session = await this.performResearch(query, sessionId);
      console.log(`Research session ${sessionId} completed`);
      
      return { success: true, data: session };
    } catch (error) {
      console.error('Research failed:', error);
      return { success: false, error: error as Error };
    }
  }

  private async performResearch(query: ResearchQuery, sessionId: string): Promise<ResearchSession> {
    const startTime = new Date();
    
    // Add query to context
    this.contextManager.addMessage('user', `Research Query: ${query.query}`);
    
    // Step 1: Initial search
    const searchResults = await this.performSearch(query);
    
    // Step 2: Filter and prioritize results
    const prioritizedResults = this.prioritizeResults(searchResults);
    
    // Step 3: Scrape top results
    const urlsToScrape = this.selectUrlsForScraping(prioritizedResults);
    const scrapedContent = await this.scrapeContent(urlsToScrape);
    
    // Step 4: Extract insights and synthesize
    const summary = await this.synthesizeFindings(prioritizedResults, scrapedContent);
    
    // Add findings to context
    this.contextManager.addMessage('assistant', `Research Summary: ${summary}`);
    
    return {
      id: sessionId,
      query,
      results: prioritizedResults,
      scrapedContent,
      summary,
      createdAt: startTime,
      updatedAt: new Date()
    };
  }

  private async performSearch(query: ResearchQuery): Promise<SearchResult[]> {
    const result = await this.searxngService.search(query);
    
    if (result.success) {
      return result.data!;
    } else {
      console.log('Initial search found 0 results');
      return [];
    }
  }

  private prioritizeResults(results: SearchResult[]): SearchResult[] {
    const sorted = [...results].sort((a, b) => {
      const scoreA = a.relevanceScore || 0;
      const scoreB = b.relevanceScore || 0;
      return scoreB - scoreA; // Descending order
    });
    
    console.log(`Prioritized ${sorted.length} results`);
    return sorted;
  }

  private selectUrlsForScraping(results: SearchResult[]): string[] {
    const selected = results.slice(0, this.config.maxScrapingDepth);
    console.log(`Selected ${selected.length} URLs for scraping`);
    
    return selected.map(result => result.url);
  }

  private async scrapeContent(urls: string[]): Promise<ScrapedContent[]> {
    const result = await this.scraper.scrapeMultiple(urls);
    
    if (result.success) {
      console.log(`Scraped ${result.data!.length} pages`);
      return result.data!;
    } else {
      console.log('Scraped 0 pages');
      return [];
    }
  }

  private async synthesizeFindings(
    searchResults: SearchResult[], 
    scrapedContent: ScrapedContent[]
  ): Promise<string> {
    
    // Extract key insights from search results
    const keyInsights = [...searchResults].sort((a, b) => {
      const scoreA = a.relevanceScore || 0;
      const scoreB = b.relevanceScore || 0;
      return scoreB - scoreA; // Descending order
    });

    console.log(`Extracted insights from ${keyInsights.length} search results`);

    // Extract main content from scraped pages
    const mainContent = scrapedContent
      .filter(content => content.metadata.success)
      .map(content => ({
        title: content.title,
        summary: this.extractSummary(content.extractedText),
        wordCount: content.metadata.wordCount
      }));

    console.log(`Analyzed ${mainContent.length} scraped pages`);

    // Generate synthesis
    const synthesis = this.generateSynthesis(keyInsights, mainContent);
    
    return synthesis;
  }

  private extractSummary(text: string): string {
    // Simple extraction of first few sentences as summary
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 10);
    return sentences.slice(0, 3).join('. ') + '.';
  }

  private generateSynthesis(keyInsights: any[], mainContent: any[]): string {
    let synthesis = `Research Summary:\n\n`;
    
    // Add key findings from search
    if (keyInsights.length > 0) {
      synthesis += `Key Search Insights:\n`;
      keyInsights.slice(0, 5).forEach((insight, index) => {
        synthesis += `${index + 1}. ${insight.title} (Relevance: ${(insight.relevanceScore || 0 * 100).toFixed(1)}%)\n`;
        synthesis += `   ${insight.snippet.substring(0, 150)}...\n\n`;
      });
    }

    // Add insights from scraped content
    if (mainContent.length > 0) {
      synthesis += `Detailed Content Analysis:\n`;
      mainContent.forEach((content, index) => {
        synthesis += `${index + 1}. ${content.title}\n`;
        synthesis += `   Summary: ${content.summary}\n`;
        synthesis += `   Word Count: ${content.wordCount.toLocaleString()}\n\n`;
      });
    }

    return synthesis;
  }

  private generateSessionId(): string {
    return `research_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Advanced research methods
  async iterativeResearch(
    initialQuery: ResearchQuery,
    maxIterations: number = 3
  ): Promise<{ success: boolean; data?: ResearchSession[]; error?: Error }> {
    const sessions: ResearchSession[] = [];
    
    for (let iteration = 0; iteration < maxIterations; iteration++) {
      console.log(`Starting research iteration ${iteration + 1}/${maxIterations}`);
      
      const result = await this.performResearch(initialQuery, `iterative_${iteration + 1}`);
      
      if (result) {
        sessions.push(result);
        
        // Generate follow-up query based on findings
        const followUpQuery = this.generateFollowUpQuery(result, iteration);
        
        if (followUpQuery) {
          initialQuery.query = followUpQuery;
        } else {
          break; // No more useful queries to generate
        }
      }
    }

    return { success: true, data: sessions };
  }

  private generateFollowUpQuery(session: ResearchSession, iteration: number): string | null {
    // Simple follow-up query generation based on content gaps
    const contentLength = session.scrapedContent.reduce(
      (total, content) => total + content.extractedText.length, 0
    );

    if (contentLength < 1000) {
      return `More detailed information about ${session.query.query}`;
    }

    if (iteration < 2) {
      return `Recent developments and updates about ${session.query.query}`;
    }

    return null;
  }

  // Context management methods
  getContextManager(): ContextManager {
    return this.contextManager;
  }

  clearContext(): void {
    this.contextManager.clearContext();
  }

  // Configuration methods
  updateConfig(newConfig: Partial<ResearchConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  getConfig(): ResearchConfig {
    return { ...this.config };
  }
}

// Factory function for creating DeepResearchTool
export const createDeepResearchTool = (config: ResearchConfig) =>
  new DeepResearchTool(config);



