export interface SearchResult {
    title: string;
    url: string;
    snippet: string;
    source: string;
    relevanceScore?: number;
}
export interface ScrapedContent {
    url: string;
    title: string;
    content: string;
    extractedText: string;
    metadata: {
        wordCount: number;
        extractionTime: Date;
        success: boolean;
    };
}
export interface ResearchQuery {
    query: string;
    maxResults?: number;
    searchDepth?: 'basic' | 'deep' | 'comprehensive';
    timeRange?: 'day' | 'week' | 'month' | 'year' | 'all';
    language?: string;
    safeSearch?: 'none' | 'moderate' | 'strict';
}
export interface ResearchSession {
    id: string;
    query: ResearchQuery;
    results: SearchResult[];
    scrapedContent: ScrapedContent[];
    summary: string;
    createdAt: Date;
    updatedAt: Date;
}
export interface ContextWindow {
    maxTokens: number;
    currentUsage: number;
    messages: Array<{
        role: 'user' | 'assistant' | 'system';
        content: string;
        timestamp: Date;
    }>;
}
export interface ResearchConfig {
    searxngEndpoint: string;
    maxSearchResults: number;
    maxScrapingDepth: number;
    contextWindow: ContextWindow;
    enableLoopDetection: boolean;
    maxLoops: number;
}
