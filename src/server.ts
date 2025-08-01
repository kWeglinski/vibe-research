
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { createDeepResearchTool } from './services/research';
import { ResearchConfig, ResearchQuery } from './types';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true
}));
app.use(morgan('combined'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize research tool
const config: ResearchConfig = {
  searxngEndpoint: process.env.SEARXNG_ENDPOINT || 'http://localhost:8080',
  maxSearchResults: parseInt(process.env.MAX_SEARCH_RESULTS || '20'),
  maxScrapingDepth: parseInt(process.env.MAX_SCRAPING_DEPTH || '5'),
  contextWindow: {
    maxTokens: parseInt(process.env.CONTEXT_WINDOW_TOKENS || '10000'),
    currentUsage: 0,
    messages: []
  },
  enableLoopDetection: true,
  maxLoops: 3
};

const researchTool = createDeepResearchTool(config);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Research endpoint
app.post('/api/research', async (req, res) => {
  try {
    const { query, options = {} } = req.body;
    
    if (!query) {
      return res.status(400).json({
        error: 'Query is required',
        code: 'MISSING_QUERY'
      });
    }

    const researchQuery: ResearchQuery = {
      query,
      language: options.language || 'en',
      timeRange: options.timeRange || 'all',
      safeSearch: options.safeSearch === undefined ? 'moderate' : options.safeSearch
    };

    const result = await researchTool.conductResearch(researchQuery);

    res.json({
      success: true,
      data: {
        session: result,
        timestamp: new Date().toISOString(),
        query: researchQuery
      }
    });

  } catch (error) {
    console.error('Research API error:', error);
    
    res.status(500).json({
      success: false,
      error: 'Research failed',
      code: 'RESEARCH_ERROR',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Batch research endpoint
app.post('/api/research/batch', async (req, res) => {
  try {
    const { queries, options = {} } = req.body;
    
    if (!Array.isArray(queries) || queries.length === 0) {
      return res.status(400).json({
        error: 'Queries must be a non-empty array',
        code: 'INVALID_QUERIES'
      });
    }

    if (queries.length > 10) {
      return res.status(400).json({
        error: 'Maximum 10 queries allowed per batch',
        code: 'BATCH_TOO_LARGE'
      });
    }

    const researchQueries: ResearchQuery[] = queries.map((q, index) => ({
      query: q.query || `query_${index}`,
      language: q.language || options.language || 'en',
      timeRange: q.timeRange || options.timeRange || 'all',
      safeSearch: (q.safeSearch as any) || (options.safeSearch as any) || 'moderate'
    }));

    const results = [];
    
    for (const query of researchQueries) {
      try {
        const result = await researchTool.conductResearch(query);
        results.push({
          query,
          success: true,
          data: result
        });
      } catch (error) {
        results.push({
          query,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    res.json({
      success: true,
      data: {
        results,
        timestamp: new Date().toISOString(),
        totalQueries: queries.length
      }
    });

  } catch (error) {
    console.error('Batch research API error:', error);
    
    res.status(500).json({
      success: false,
      error: 'Batch research failed',
      code: 'BATCH_RESEARCH_ERROR',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Context management endpoints
app.get('/api/context', (req, res) => {
  const context = researchTool.getContextManager();
  
  res.json({
    success: true,
    data: {
      messages: context.getContextMessages(),
      currentUsage: context.getCurrentUsage(),
      maxTokens: context.getMaxTokens()
    }
  });
});

app.delete('/api/context', (req, res) => {
  researchTool.clearContext();
  
  res.json({
    success: true,
    message: 'Context cleared',
    timestamp: new Date().toISOString()
  });
});

// Configuration endpoint
app.get('/api/config', (req, res) => {
  const currentConfig = researchTool.getConfig();
  
  res.json({
    success: true,
    data: {
      config: currentConfig,
      timestamp: new Date().toISOString()
    }
  });
});

app.put('/api/config', (req, res) => {
  try {
    const newConfig = req.body;
    
    researchTool.updateConfig(newConfig);
    
    res.json({
      success: true,
      message: 'Configuration updated',
      config: researchTool.getConfig(),
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    res.status(400).json({
      success: false,
      error: 'Configuration update failed',
      code: 'CONFIG_UPDATE_ERROR',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Search endpoint (search only, no scraping)
app.post('/api/search', async (req, res) => {
  try {
    const { query, options = {} } = req.body;
    
    if (!query) {
      return res.status(400).json({
        error: 'Query is required',
        code: 'MISSING_QUERY'
      });
    }

    const researchQuery: ResearchQuery = {
      query,
      language: options.language || 'en',
      timeRange: options.timeRange || 'all',
      safeSearch: options.safeSearch === undefined ? 'moderate' : options.safeSearch
    };

    // Get only search results without scraping
    const result = await researchTool.performSearch(researchQuery);

    res.json({
      success: true,
      data: {
        results: result,
        timestamp: new Date().toISOString(),
        query: researchQuery
      }
    });

  } catch (error) {
    console.error('Search API error:', error);
    
    res.status(500).json({
      success: false,
      error: 'Search failed',
      code: 'SEARCH_ERROR',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Statistics endpoint
app.get('/api/stats', (req, res) => {
  const context = researchTool.getContextManager();
  
  res.json({
    success: true,
    data: {
      context: {
        messagesCount: context.getContextMessages().length,
        currentUsage: context.getCurrentUsage(),
        maxTokens: context.getMaxTokens()
      },
      config: researchTool.getConfig(),
      timestamp: new Date().toISOString()
    }
  });
});

// Error handling middleware
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    code: 'INTERNAL_ERROR',
    message: err.message
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    code: 'NOT_FOUND',
    path: req.path
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Vibe Research API Server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🔍 Research endpoint: POST http://localhost:${PORT}/api/research`);
  console.log(`⚙️ Configuration: GET http://localhost:${PORT}/api/config`);
});

export default app;
