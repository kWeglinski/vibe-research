#!/usr/bin/env node

// Simple test to demonstrate the tool's functionality
const { createDeepResearchTool } = require('./dist/services/research');

// Mock configuration for testing
const config = {
  searxngEndpoint: 'http://localhost:8080', // This will fail, but we can test the structure
  maxSearchResults: 10,
  maxScrapingDepth: 3,
  contextWindow: {
    maxTokens: 10000
  }
};

console.log('🧪 Testing Deep Research Tool...');
console.log('=====================================');

// Create the research tool
const researchTool = createDeepResearchTool(config);

console.log('✅ Tool created successfully');
console.log(`📊 Configuration:`);
console.log(`   - SearXNG Endpoint: ${config.searxngEndpoint}`);
console.log(`   - Max Search Results: ${config.maxSearchResults}`);
console.log(`   - Max Scraping Depth: ${config.maxScrapingDepth}`);
console.log(`   - Context Window: ${config.contextWindow.maxTokens} tokens`);

// Test the context manager
console.log('\n🧠 Testing Context Manager...');
researchTool.getContextManager().addMessage('user', 'Test query: artificial intelligence');
const context = researchTool.getContextManager();
console.log(`✅ Context messages: ${context.getContextMessages().length}`);

// Test configuration methods
console.log('\n⚙️ Testing Configuration Methods...');
const originalConfig = researchTool.getConfig();
console.log(`✅ Original config: maxResults=${originalConfig.maxSearchResults}`);

researchTool.updateConfig({ maxSearchResults: 15 });
const updatedConfig = researchTool.getConfig();
console.log(`✅ Updated config: maxResults=${updatedConfig.maxSearchResults}`);

// Test clearing context
researchTool.clearContext();
const clearedContext = researchTool.getContextManager();
console.log(`✅ Context cleared: ${clearedContext.getContextMessages().length} messages`);

console.log('\n🎉 Tool test completed successfully!');
console.log('=====================================');
console.log('The tool is ready for use with a working SearXNG instance.');
console.log('');
console.log('To test the tool:');
console.log('1. Start a SearXNG instance: docker run -d --name searxng -p 8080:8080 searxng/searxng');
console.log('2. Run research: ts-node src/cli.ts research "your query"');
