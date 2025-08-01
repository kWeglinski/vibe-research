# Vibe Research Tool

A comprehensive deep research tool built in Node.js that performs web search and content scraping to find the most satisfying answers to user questions.

## Features

- **Deep Research**: Conducts comprehensive web research using SearXNG search engine
- **Content Scraping**: Intelligent web scraping with content extraction and analysis
- **Context Management**: Manages research context to prevent overflow while preserving important data
- **Functional Programming**: Built with functional programming principles and modern JavaScript patterns
- **Iterative Research**: Supports multi-round research for deeper insights
- **Batch Processing**: Can handle multiple queries efficiently
- **CLI Interface**: Easy-to-use command-line interface with various options

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd vibe-research
```

2. Install dependencies:
```bash
npm install
```

3. Build the project:
```bash
npm run build
```

## Usage

### Basic Research

```bash
# Run a single research query
npm run dev -- research "latest developments in artificial intelligence 2024"

# Or using the built version
npm start research "latest developments in artificial intelligence 2024"
```

### Advanced Options

```bash
# With custom options
npm run dev -- research "artificial intelligence" \
  --max-results 15 \
  --depth comprehensive \
  --time-range month \
  --language en \
  --searxng-endpoint https://your-searxng-instance.com
```

### Batch Research

```bash
# Process multiple queries from a file
echo -e "latest AI developments\nquantum computing advances\nrenewable energy news" > queries.txt
npm run dev -- batch queries.txt
```

### Interactive Mode

```bash
# Start interactive research session
npm run dev -- interactive
```

## Configuration

### Environment Variables

```bash
# SearXNG Endpoint (required)
SEARXNG_ENDPOINT=http://localhost:8080

# Default search parameters
MAX_SEARCH_RESULTS=20
MAX_SCRAPING_DEPTH=5
CONTEXT_WINDOW_TOKENS=10000
```

### Configuration File

Create a `config.json` file:

```json
{
  "searxngEndpoint": "http://localhost:8080",
  "maxSearchResults": 20,
  "maxScrapingDepth": 5,
  "contextWindow": {
    "maxTokens": 10000
  }
}
```

## Architecture

### Core Components

1. **SearXNG Service** (`src/services/searxng.ts`)
   - Handles web search queries
   - Implements result prioritization and relevance scoring
   - Supports retry logic for failed requests

2. **Web Scraper** (`src/services/scraper.ts`)
   - Intelligent web scraping with content extraction
   - Handles rate limiting and error recovery
   - Extracts structured data (JSON-LD, microdata)

3. **Research Orchestrator** (`src/services/research.ts`)
   - Coordinates search and scraping operations
   - Synthesizes findings from multiple sources
   - Manages research context and sessions

4. **Context Manager** (`src/utils/context.ts`)
   - Maintains conversation context
   - Prevents context overflow while preserving important data
   - Provides token usage tracking

### Functional Programming Utilities (`src/utils/functional.ts`)

- `safeAsync`: Safe async operations with error handling
- `retry`: Retry mechanism for failed operations
- `tap`: Side-effect execution in async pipelines
- `uniqueBy`, `sortBy`: Data manipulation utilities

## API Reference

### DeepResearchTool Class

```typescript
class DeepResearchTool {
  constructor(config: ResearchConfig)
  
  // Main research methods
  async conductResearch(query: ResearchQuery): Promise<ResearchSession>
  async iterativeResearch(initialQuery: ResearchQuery, maxIterations?: number): Promise<ResearchSession[]>
  
  // Context management
  getContextManager(): ContextManager
  clearContext(): void
  
  // Configuration
  updateConfig(newConfig: Partial<ResearchConfig>): void
  getConfig(): ResearchConfig
}
```

### Types

```typescript
interface ResearchQuery {
  query: string;
  language?: string;
  timeRange?: 'day' | 'week' | 'month' | 'year' | 'all';
  safeSearch?: boolean;
}

interface ResearchSession {
  id: string;
  query: ResearchQuery;
  results: SearchResult[];
  scrapedContent: ScrapedContent[];
  summary: string;
  createdAt: Date;
  updatedAt: Date;
}
```

## Setting Up SearXNG

To use the tool, you need a working SearXNG instance:

### Using Docker (Recommended)

```bash
# Pull and run SearXNG
docker run -d \
  --name searxng \
  -p 8080:8080 \
  searxng/searxng

# Or with custom configuration
docker run -d \
  --name searxng \
  -p 8080:8080 \
  -v $(pwd)/searxng-settings.yml:/etc/searxng/settings.yml \
  searxng/searxng
```

### Manual Installation

```bash
# Install dependencies
sudo apt-get install python3-dev python3-pip git build-essential libffi-dev

# Clone and setup
git clone https://github.com/searxng/searxng.git
cd searxng

# Install Python dependencies
pip3 install -e .

# Run SearXNG
python3 searx/webapp.py
```

## Development

### Project Structure

```
src/
├── cli.ts                 # Command-line interface
├── services/              # Core services
│   ├── searxng.ts        # SearXNG search service
│   ├── scraper.ts        # Web scraping service  
│   └── research.ts       # Research orchestrator
├── utils/                # Utilities
│   ├── functional.ts     # Functional programming utilities
│   └── context.ts        # Context management
├── types/                # TypeScript type definitions
│   └── index.ts
└── main.ts              # Entry point
```

### Building and Testing

```bash
# Build the project
npm run build

# Run in development mode
npm run dev

# Run tests (when implemented)
npm test

# Lint code
npm lint
```

## Examples

### Example 1: Technology Research

```bash
npm run dev -- research "latest developments in quantum computing 2024" \
  --max-results 10 \
  --depth comprehensive \
  --time-range year
```

### Example 2: Market Research

```bash
npm run dev -- research "renewable energy market trends" \
  --max-results 15 \
  --depth deep
```

### Example 3: Academic Research

```bash
npm run dev -- research "machine learning applications in healthcare" \
  --max-results 20 \
  --depth comprehensive
```

## Troubleshooting

### Common Issues

1. **SearXNG Connection Failed**
   - Ensure SearXNG is running on the specified endpoint
   - Check network connectivity and firewall settings
   - Verify the endpoint URL is correct

2. **Scraping Errors**
   - Some websites may block scraping attempts
   - Try adjusting the `maxScrapingDepth` parameter
   - Consider using a rotating user agent

3. **Context Overflow**
   - The tool automatically manages context to prevent overflow
   - Use `clearContext()` between research sessions if needed

### Debug Mode

Enable debug logging:

```bash
DEBUG=vibe-research:* npm run dev -- research "your query"
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [SearXNG](https://github.com/searxng/searxng) - Privacy-friendly metasearch engine
- [Cheerio](https://cheerio.js.org/) - Fast, flexible, and lean implementation of core jQuery designed specifically for the server
- [Axios](https://axios-http.com/) - Promise based HTTP client for the browser and node.js

## Support

For issues, questions, or contributions, please open an issue on the GitHub repository.

