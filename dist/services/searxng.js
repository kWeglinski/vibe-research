"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createSearXNGService = exports.SearXNGService = void 0;
const axios_1 = __importDefault(require("axios"));
const functional_1 = require("../utils/functional");
class SearXNGService {
    endpoint;
    timeout = 30000;
    constructor(endpoint, timeout = 30000) {
        this.endpoint = endpoint;
        this.timeout = timeout;
    }
    async search(query) {
        return (0, functional_1.safeAsync)(() => this.performSearch(query))
            .then(result => {
            if (result.success) {
                console.log(`Found ${result.data.length} search results`);
            }
            return result;
        });
    }
    async performSearch(query) {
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
            const response = await axios_1.default.get(url, {
                timeout: this.timeout,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (compatible; VibeResearch/1.0)',
                    'Accept': 'application/json'
                }
            });
            const results = response.data?.results || [];
            return results.map(this.transformSearchResult).filter(Boolean);
        }
        catch (error) {
            console.error('SearXNG search error:', error);
            return [];
        }
    }
    transformSearchResult = (result) => ({
        title: result.title || 'No Title',
        url: result.url || '',
        snippet: result.content || result.snippet || 'No content available',
        source: result.source || 'Unknown',
        relevanceScore: this.calculateRelevanceScore(result)
    });
    calculateRelevanceScore(result) {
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
    extractDomain(url) {
        try {
            const urlObj = new URL(url);
            return urlObj.hostname.replace('www.', '');
        }
        catch {
            return null;
        }
    }
    async searchWithRetry(query, retries = 3) {
        return (0, functional_1.safeAsync)(() => this.performSearch(query))
            .then(result => {
            if (result.success) {
                console.log(`Retry search completed with ${result.data.length} results`);
            }
            return result.success ? result.data : [];
        });
    }
}
exports.SearXNGService = SearXNGService;
// Factory function for creating SearXNG service
const createSearXNGService = (endpoint, timeout) => new SearXNGService(endpoint, timeout);
exports.createSearXNGService = createSearXNGService;
//# sourceMappingURL=searxng.js.map