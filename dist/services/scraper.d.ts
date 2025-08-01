import { ScrapedContent } from '../types';
export declare class WebScraper {
    private readonly timeout;
    private readonly maxContentLength;
    constructor(timeout?: number, maxContentLength?: number);
    scrape(url: string): Promise<{
        success: boolean;
        data?: ScrapedContent;
        error?: Error;
    }>;
    scrapeMultiple(urls: string[]): Promise<{
        success: boolean;
        data?: ScrapedContent[];
        error?: Error;
    }>;
    private performScraping;
    private extractTitle;
    private extractMainContent;
    private cleanText;
    private countWords;
    scrapeWithRetry(url: string, retries?: number): Promise<ScrapedContent>;
    scrapeBatch(urls: string[], batchSize?: number): Promise<ScrapedContent[]>;
    extractStructuredData(url: string): Promise<any[]>;
}
export declare const createWebScraper: (timeout?: number, maxContentLength?: number) => WebScraper;
