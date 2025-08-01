#!/usr/bin/env node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const commander_1 = require("commander");
const research_1 = require("./services/research");
const program = new commander_1.Command();
program
    .name('vibe-research')
    .description('Comprehensive Deep Research Tool')
    .version('1.0.0');
program
    .command('research')
    .description('Conduct deep research on a topic')
    .argument('<query>', 'Research query/topic')
    .option('-m, --max-results <number>', 'Maximum search results', parseInt)
    .option('-d, --depth <level>', 'Search depth (basic|deep|comprehensive)', 'deep')
    .option('-t, --time-range <range>', 'Time range (day|week|month|year|all)', 'all')
    .option('-l, --language <lang>', 'Search language', 'en')
    .option('--searxng-endpoint <url>', 'SearXNG endpoint URL', 'http://localhost:8080')
    .option('--max-tokens <number>', 'Maximum context tokens', parseInt)
    .action(async (query, options) => {
    try {
        const config = {
            searxngEndpoint: options.searxngEndpoint,
            maxSearchResults: options.maxResults || 20,
            maxScrapingDepth: 5,
            contextWindow: {
                maxTokens: options.maxTokens || 4000,
                currentUsage: 0,
                messages: []
            },
            enableLoopDetection: true,
            maxLoops: 3
        };
        const researchTool = (0, research_1.createDeepResearchTool)(config);
        const researchQuery = {
            query,
            maxResults: options.maxResults || 20,
            searchDepth: options.depth,
            timeRange: options.timeRange,
            language: options.language
        };
        console.log(`🔍 Starting research on: "${query}"`);
        const result = await researchTool.conductResearch(researchQuery);
        if (result.success) {
            const session = result.data;
            console.log(`\n📊 Research Results:`);
            console.log(`Session ID: ${session.id}`);
            console.log(`Query: ${session.query.query}`);
            console.log(`Found ${session.results.length} search results`);
            console.log(`Scraped ${session.scrapedContent.length} pages`);
            console.log(`\n📝 Summary:`);
            console.log(session.summary);
            if (session.scrapedContent.length > 0) {
                console.log(`\n📄 Scraped Content:`);
                session.scrapedContent.forEach((content, index) => {
                    console.log(`\n${index + 1}. ${content.title}`);
                    console.log(`   URL: ${content.url}`);
                    console.log(`   Word Count: ${content.metadata.wordCount.toLocaleString()}`);
                    if (content.extractedText.length > 0) {
                        console.log(`   Preview: ${content.extractedText.substring(0, 200)}...`);
                    }
                });
            }
        }
        else {
            console.error('❌ Research failed:', result.error?.message);
            process.exit(1);
        }
    }
    catch (error) {
        console.error('❌ Error:', error instanceof Error ? error.message : 'Unknown error');
        process.exit(1);
    }
});
program
    .command('interactive')
    .description('Start interactive research session')
    .option('--searxng-endpoint <url>', 'SearXNG endpoint URL', 'http://localhost:8080')
    .action(async (options) => {
    try {
        const config = {
            searxngEndpoint: options.searxngEndpoint,
            maxSearchResults: 20,
            maxScrapingDepth: 5,
            contextWindow: {
                maxTokens: 4000,
                currentUsage: 0,
                messages: []
            },
            enableLoopDetection: true,
            maxLoops: 3
        };
        const researchTool = (0, research_1.createDeepResearchTool)(config);
        console.log('🚀 Welcome to Vibe Research Interactive Mode');
        console.log('Type "exit" or "quit" to end the session\n');
        const readline = require('readline');
        const rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });
        const askQuestion = (query) => {
            return new Promise(resolve => rl.question(query, resolve));
        };
        while (true) {
            const query = await askQuestion('🔍 Enter your research query (or "exit"): ');
            if (query.toLowerCase() === 'exit' || query.toLowerCase() === 'quit') {
                break;
            }
            if (!query.trim()) {
                console.log('Please enter a valid query.\n');
                continue;
            }
            try {
                const researchQuery = {
                    query,
                    maxResults: 20,
                    searchDepth: 'comprehensive',
                    timeRange: 'all',
                    language: 'en'
                };
                console.log(`\n🔍 Researching: "${query}"`);
                const result = await researchTool.conductResearch(researchQuery);
                if (result.success) {
                    const session = result.data;
                    console.log(`\n📊 Results:`);
                    console.log(`Found ${session.results.length} search results`);
                    console.log(`\n📝 Summary:`);
                    console.log(session.summary);
                }
                else {
                    console.error('❌ Research failed:', result.error?.message);
                }
            }
            catch (error) {
                console.error('❌ Error:', error instanceof Error ? error.message : 'Unknown error');
            }
            console.log('\n' + '='.repeat(50) + '\n');
        }
        rl.close();
        console.log('👋 Goodbye!');
    }
    catch (error) {
        console.error('❌ Error:', error instanceof Error ? error.message : 'Unknown error');
        process.exit(1);
    }
});
program
    .command('batch')
    .description('Process multiple research queries from a file')
    .argument('<file>', 'File containing queries (one per line)')
    .option('--searxng-endpoint <url>', 'SearXNG endpoint URL', 'http://localhost:8080')
    .option('--output <file>', 'Output file for results')
    .action(async (file, options) => {
    try {
        const fs = require('fs');
        const path = require('path');
        if (!fs.existsSync(file)) {
            console.error(`❌ File not found: ${file}`);
            process.exit(1);
        }
        const queries = fs.readFileSync(file, 'utf8')
            .split('\n')
            .map((q) => q.trim())
            .filter((q) => q.length > 0);
        console.log(`📁 Loaded ${queries.length} queries from: ${file}`);
        const config = {
            searxngEndpoint: options.searxngEndpoint,
            maxSearchResults: 20,
            maxScrapingDepth: 5,
            contextWindow: {
                maxTokens: 4000,
                currentUsage: 0,
                messages: []
            },
            enableLoopDetection: true,
            maxLoops: 3
        };
        const researchTool = (0, research_1.createDeepResearchTool)(config);
        const results = [];
        for (let i = 0; i < queries.length; i++) {
            const query = queries[i];
            console.log(`\n🔍 Processing query ${i + 1}/${queries.length}: "${query}"`);
            try {
                const researchQuery = {
                    query,
                    maxResults: 20,
                    searchDepth: 'comprehensive',
                    timeRange: 'all',
                    language: 'en'
                };
                const result = await researchTool.conductResearch(researchQuery);
                if (result.success) {
                    results.push({
                        query,
                        session: result.data,
                        success: true
                    });
                }
                else {
                    results.push({
                        query,
                        error: result.error?.message || 'Unknown error',
                        success: false
                    });
                }
            }
            catch (error) {
                results.push({
                    query,
                    error: error instanceof Error ? error.message : 'Unknown error',
                    success: false
                });
            }
        }
        // Save results if output file specified
        if (options.output) {
            const outputPath = path.resolve(options.output);
            fs.writeFileSync(outputPath, JSON.stringify(results, null, 2));
            console.log(`\n💾 Results saved to: ${outputPath}`);
        }
        // Print summary
        const successful = results.filter(r => r.success).length;
        const failed = results.length - successful;
        console.log(`\n📊 Batch Processing Summary:`);
        console.log(`Total queries: ${results.length}`);
        console.log(`Successful: ${successful}`);
        console.log(`Failed: ${failed}`);
    }
    catch (error) {
        console.error('❌ Error:', error instanceof Error ? error.message : 'Unknown error');
        process.exit(1);
    }
});
program.parse();
//# sourceMappingURL=cli.js.map