import { ResearchQuery, SearchResult } from '../types';
export declare class SearXNGService {
    private readonly endpoint;
    private readonly timeout;
    constructor(endpoint: string, timeout?: number);
    search(query: ResearchQuery): Promise<{
        success: boolean;
        data?: SearchResult[];
        error?: Error;
    }>;
    private performSearch;
    private transformSearchResult;
    private calculateRelevanceScore;
    private extractDomain;
    searchWithRetry(query: ResearchQuery, retries?: number): Promise<SearchResult[]>;
}
export declare const createSearXNGService: (endpoint: string, timeout?: number) => SearXNGService;
