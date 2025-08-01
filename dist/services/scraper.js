"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createWebScraper = exports.WebScraper = void 0;
const axios_1 = __importDefault(require("axios"));
const cheerio = __importStar(require("cheerio"));
const functional_1 = require("../utils/functional");
class WebScraper {
    timeout = 30000;
    maxContentLength = 50000;
    constructor(timeout = 30000, maxContentLength = 50000) {
        this.timeout = timeout;
        this.maxContentLength = maxContentLength;
    }
    async scrape(url) {
        return (0, functional_1.safeAsync)(() => this.performScraping(url))
            .then(result => {
            if (result.success) {
                console.log(`Successfully scraped: ${result.data.title}`);
            }
            return result;
        });
    }
    async scrapeMultiple(urls) {
        return (0, functional_1.safeAsync)(() => Promise.all(urls.map(url => this.performScraping(url))))
            .then(result => {
            if (result.success) {
                console.log(`Scraped ${result.data.length} pages`);
            }
            return result;
        });
    }
    async performScraping(url) {
        try {
            // Fetch the page content
            const response = await axios_1.default.get(url, {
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
        }
        catch (error) {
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
    extractTitle($, url) {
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
        }
        catch {
            return 'Unknown Title';
        }
    }
    extractMainContent($) {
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
    cleanText(text) {
        return text
            .replace(/\s+/g, ' ') // Multiple spaces to single space
            .replace(/\n\s*\n/g, '\n\n') // Multiple newlines to double newline
            .trim();
    }
    countWords(text) {
        return text.trim().split(/\s+/).filter(word => word.length > 0).length;
    }
    async scrapeWithRetry(url, retries = 3) {
        return (0, functional_1.retry)(() => this.performScraping(url), retries);
    }
    async scrapeBatch(urls, batchSize = 5) {
        const batches = [];
        for (let i = 0; i < urls.length; i += batchSize) {
            batches.push(urls.slice(i, i + batchSize));
        }
        const results = [];
        for (const batch of batches) {
            const batchResults = await Promise.all(batch.map(url => this.performScraping(url)));
            results.push(...batchResults);
        }
        return results;
    }
    // Extract structured data from page (JSON-LD, microdata)
    async extractStructuredData(url) {
        try {
            const response = await axios_1.default.get(url, {
                timeout: this.timeout,
                headers: { 'User-Agent': 'Mozilla/5.0 (compatible; VibeResearch/1.0)' }
            });
            const $ = cheerio.load(response.data);
            const structuredData = [];
            // Extract JSON-LD
            const jsonLdScripts = $('script[type="application/ld+json"]');
            jsonLdScripts.each((_, element) => {
                try {
                    const jsonData = JSON.parse($(element).text());
                    structuredData.push(jsonData);
                }
                catch (error) {
                    console.warn('Failed to parse JSON-LD:', error);
                }
            });
            return structuredData;
        }
        catch (error) {
            console.error('Structured data extraction error:', error);
            return [];
        }
    }
}
exports.WebScraper = WebScraper;
// Factory function for creating WebScraper
const createWebScraper = (timeout, maxContentLength) => new WebScraper(timeout, maxContentLength);
exports.createWebScraper = createWebScraper;
//# sourceMappingURL=scraper.js.map