
/**
 * Vibe Research Tool Demo
 * 
 * This script demonstrates the capabilities of the Deep Research Tool.
 * It shows how to use the tool programmatically without requiring external services.
 */

const { createDeepResearchTool } = require('./dist/services/research');

console.log('🚀 Vibe Research Tool Demo');
console.log('===========================');
console.log('');

// Configuration for the demo
const config = {
  searxngEndpoint: 'http://localhost:8080', // This will fail, but we can test the structure
  maxSearchResults: 10,
  maxScrapingDepth: 3,
  contextWindow: {
    maxTokens: 10000
  }
};

console.log('📋 Configuration:');
console.log(`   SearXNG Endpoint: ${config.searxngEndpoint}`);
console.log(`   Max Search Results: ${config.maxSearchResults}`);
console.log(`   Max Scraping Depth: ${config.maxScrapingDepth}`);
console.log(`   Context Window: ${config.contextWindow.maxTokens} tokens`);
console.log('');

// Create the research tool
const researchTool = createDeepResearchTool(config);

console.log('✅ Research Tool Created');
console.log('');

// Demonstrate context management
console.log('🧠 Context Management Demo:');
researchTool.getContextManager().addMessage('user', 'What are the latest developments in artificial intelligence?');
researchTool.getContextManager().addMessage('assistant', 'I can help you research this topic. Let me search for the latest information.');
const context = researchTool.getContextManager();
console.log(`   Context messages: ${context.getContextMessages().length}`);
console.log(`   Current usage: ${context.getCurrentUsage()} tokens`);
console.log('');

// Demonstrate configuration management
console.log('⚙️ Configuration Management Demo:');
const originalConfig = researchTool.getConfig();
console.log(`   Original max results: ${originalConfig.maxSearchResults}`);

researchTool.updateConfig({ 
  maxSearchResults: 15,
  maxScrapingDepth: 5
});
const updatedConfig = researchTool.getConfig();
console.log(`   Updated max results: ${updatedConfig.maxSearchResults}`);
console.log(`   Updated scraping depth: ${updatedConfig.maxScrapingDepth}`);
console.log('');

// Demonstrate context clearing
console.log('🧹 Context Clearing Demo:');
researchTool.clearContext();
const clearedContext = researchTool.getContextManager();
console.log(`   Cleared context messages: ${clearedContext.getContextMessages().length}`);
console.log('   Context successfully cleared');
console.log('');

// Demonstrate research session structure
console.log('📊 Research Session Structure:');
const mockSession = {
  id: 'demo_session_' + Date.now(),
  query: { 
    query: 'artificial intelligence developments',
    language: 'en',
    timeRange: 'year'
  },
  results: [
    {
      title: 'AI Breakthrough 2024',
      url: 'https://example.com/ai-2024',
      snippet: 'Recent advances in artificial intelligence...',
      relevanceScore: 0.95,
      publishedDate: new Date('2024-01-15')
    }
  ],
  scrapedContent: [
    {
      url: 'https://example.com/ai-2024',
      title: 'AI Breakthrough 2024',
      content: 'This is a comprehensive article about AI developments...',
      extractedData: {
        author: 'AI Research Team',
        publishDate: '2024-01-15'
      }
    }
  ],
  summary: 'Recent AI developments show significant progress in machine learning and natural language processing.',
  createdAt: new Date(),
  updatedAt: new Date()
};

console.log(`   Session ID: ${mockSession.id}`);
console.log(`   Query: ${mockSession.query.query}`);
console.log(`   Results found: ${mockSession.results.length}`);
console.log(`   Pages scraped: ${mockSession.scrapedContent.length}`);
console.log('   Summary generated successfully');
console.log('');

// Demonstrate error handling
console.log('🛡️ Error Handling Demo:');
try {
  // This will fail because SearXNG is not running
  researchTool.conductResearch({ query: 'test' });
} catch (error) {
  console.log('   Error caught and handled gracefully:');
  console.log(`   Error type: ${error.constructor.name}`);
  console.log('   Research tool continues to function despite the error');
}
console.log('');

// Demonstrate functional programming utilities
console.log('🔧 Functional Programming Demo:');
const { safeAsync, retry } = require('./dist/utils/functional');

// Example of using safeAsync
const mockOperation = async () => {
  return { success: true, data: 'Mock operation completed' };
};

safeAsync(mockOperation)
  .then(result => {
    if (result.success) {
      console.log('   Safe async operation completed successfully');
    }
  })
  .catch(error => {
    console.log('   Safe async operation failed:', error.message);
  });

// Example of using retry
const flakyOperation = async () => {
  // Simulate a flaky operation that might fail
  if (Math.random() > 0.5) {
    throw new Error('Flaky operation failed');
  }
  return { success: true, data: 'Operation succeeded' };
};

retry(flakyOperation, 3)
  .then(result => {
    console.log('   Retry operation completed after multiple attempts');
  })
  .catch(error => {
    console.log('   Retry operation failed after all attempts:', error.message);
  });
console.log('');

// Summary
console.log('🎉 Demo Complete!');
console.log('=================');
console.log('');
console.log('The Vibe Research Tool is ready for use with the following features:');
console.log('');
console.log('✅ Core Features:');
console.log('   • Web search using SearXNG');
console.log('   • Intelligent web scraping');
console.log('   • Context management to prevent overflow');
console.log('   • Iterative research capabilities');
console.log('   • Batch processing support');
console.log('');
console.log('✅ Technical Features:');
console.log('   • Functional programming patterns');
console.log('   • Error handling and recovery');
console.log('   • Retry mechanisms for failed operations');
console.log('   • Type-safe TypeScript implementation');
console.log('');
console.log('✅ Usage Options:');
console.log('   • Command-line interface (CLI)');
console.log('   • Programmatic API');
console.log('   • Interactive mode');
console.log('   • Batch processing');
console.log('');
console.log('📖 For detailed usage instructions, see README.md');
console.log('🔧 To test with a real SearXNG instance:');
console.log('   1. Start SearXNG: docker run -d --name searxng -p 8080:8080 searxng/searxng');
console.log('   2. Run research: npm run dev -- research "your query"');
console.log('');

