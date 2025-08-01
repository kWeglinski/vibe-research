import { ContextManager } from '../utils/context';
import { ResearchQuery, SearchResult, ResearchSession, ResearchConfig } from '../types';
export declare class DeepResearchTool {
    private searxngService;
    private scraper;
    private contextManager;
    private config;
    constructor(config: ResearchConfig);
    conductResearch(query: ResearchQuery): Promise<{
        success: boolean;
        data?: ResearchSession;
        error?: Error;
    }>;
    private performResearch;
    performSearch(query: ResearchQuery): Promise<SearchResult[]>;
    private prioritizeResults;
    private selectUrlsForScraping;
    private scrapeContent;
    private synthesizeFindings;
    private extractSummary;
    private generateSynthesis;
    private generateSessionId;
    iterativeResearch(initialQuery: ResearchQuery, maxIterations?: number): Promise<{
        success: boolean;
        data?: ResearchSession[];
        error?: Error;
    }>;
    private generateFollowUpQuery;
    getContextManager(): ContextManager;
    clearContext(): void;
    updateConfig(newConfig: Partial<ResearchConfig>): void;
    getConfig(): ResearchConfig;
}
export declare const createDeepResearchTool: (config: ResearchConfig) => DeepResearchTool;
