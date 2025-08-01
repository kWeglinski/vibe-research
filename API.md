

# Vibe Research Tool API Documentation

## Overview

The Vibe Research Tool provides a RESTful API for conducting comprehensive web research using SearXNG search and intelligent scraping.

## Base URL

```
http://localhost:3000
```

## Authentication

Currently, the API does not require authentication. In production environments, you should implement proper authentication.

## Rate Limiting

No rate limiting is currently implemented. Consider adding rate limiting for production use.

## Endpoints

### Health Check

**GET** `/health`

Check if the API server is running and healthy.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "version": "1.0.0"
}
```

### Research

**POST** `/api/research`

Conduct comprehensive research on a topic including search and scraping.

**Request Body:**
```json
{
  "query": "latest developments in artificial intelligence 2024",
  "options": {
    "language": "en",
    "timeRange": "year",
    "safeSearch": true
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "session": {
      "id": "research_1234567890",
      "query": {
        "query": "latest developments in artificial intelligence 2024",
        "language": "en",
        "timeRange": "year"
      },
      "results": [...],
      "scrapedContent": [...],
      "summary": "...",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    },
    "timestamp": "2024-01-15T10:30:00.000Z",
    "query": {...}
  }
}
```

### Batch Research

**POST** `/api/research/batch`

Conduct research on multiple queries in a single request.

**Request Body:**
```json
{
  "queries": [
    {
      "query": "artificial intelligence trends",
      "language": "en"
    },
    {
      "query": "machine learning advances 2024",
      "timeRange": "year"
    }
  ],
  "options": {
    "language": "en",
    "timeRange": "all"
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "results": [
      {
        "query": {...},
        "success": true,
        "data": {...}
      },
      {
        "query": {...},
        "success": false,
        "error": "Search failed"
      }
    ],
    "timestamp": "2024-01-15T10:30:00.000Z",
    "totalQueries": 2
  }
}
```

### Search Only

**POST** `/api/search`

Perform search without scraping (returns only search results).

**Request Body:**
```json
{
  "query": "artificial intelligence",
  "options": {
    "language": "en",
    "timeRange": "month"
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "results": [...],
    "timestamp": "2024-01-15T10:30:00.000Z",
    "query": {...}
  }
}
```

### Context Management

**GET** `/api/context`

Get current research context.

**Response:**
```json
{
  "success": true,
  "data": {
    "messages": [...],
    "currentUsage": 1500,
    "maxTokens": 10000
  }
}
```

**DELETE** `/api/context`

Clear research context.

**Response:**
```json
{
  "success": true,
  "message": "Context cleared",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Configuration

**GET** `/api/config`

Get current configuration.

**Response:**
```json
{
  "success": true,
  "data": {
    "config": {
      "searxngEndpoint": "http://localhost:8080",
      "maxSearchResults": 20,
      "maxScrapingDepth": 5,
      "contextWindow": {
        "maxTokens": 10000
      }
    },
    "timestamp": "2024-01-15T10:30:00.000Z"
  }
}
```

**PUT** `/api/config`

Update configuration.

**Request Body:**
```json
{
  "maxSearchResults": 15,
  "maxScrapingDepth": 3
}
```

**Response:**
```json
{
  "success": true,
  "message": "Configuration updated",
  "config": {...},
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Statistics

**GET** `/api/stats`

Get API statistics and current state.

**Response:**
```json
{
  "success": true,
  "data": {
    "context": {
      "messagesCount": 3,
      "currentUsage": 1500,
      "maxTokens": 10000
    },
    "config": {...},
    "timestamp": "2024-01-15T10:30:00.000Z"
  }
}
```

## Error Responses

All endpoints return error responses in the following format:

```json
{
  "success": false,
  "error": "Error description",
  "code": "ERROR_CODE",
  "message": "Detailed error message"
}
```

### Common Error Codes

- `MISSING_QUERY`: Query parameter is required
- `INVALID_QUERIES`: Queries must be a non-empty array
- `BATCH_TOO_LARGE`: Maximum 10 queries allowed per batch
- `RESEARCH_ERROR`: Research operation failed
- `BATCH_RESEARCH_ERROR`: Batch research operation failed
- `SEARCH_ERROR`: Search operation failed
- `CONFIG_UPDATE_ERROR`: Configuration update failed
- `INTERNAL_ERROR`: Internal server error
- `NOT_FOUND`: Endpoint not found

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | API server port | 3000 |
| `SEARXNG_ENDPOINT` | SearXNG instance URL | http://localhost:8080 |
| `MAX_SEARCH_RESULTS` | Maximum search results | 20 |
| `MAX_SCRAPING_DEPTH` | Maximum pages to scrape | 5 |
| `CONTEXT_WINDOW_TOKENS` | Context window size | 10000 |
| `CORS_ORIGIN` | CORS allowed origin | * |

## Usage Examples

### cURL Examples

**Health Check:**
```bash
curl http://localhost:3000/health
```

**Research:**
```bash
curl -X POST http://localhost:3000/api/research \
  -H "Content-Type: application/json" \
  -d '{
    "query": "latest AI developments 2024",
    "options": {
      "language": "en",
      "timeRange": "year"
    }
  }'
```

**Batch Research:**
```bash
curl -X POST http://localhost:3000/api/research/batch \
  -H "Content-Type: application/json" \
  -d '{
    "queries": [
      {"query": "artificial intelligence"},
      {"query": "machine learning"}
    ]
  }'
```

### JavaScript/Node.js Example

```javascript
const axios = require('axios');

// Single research query
async function conductResearch() {
  try {
    const response = await axios.post('http://localhost:3000/api/research', {
      query: 'latest developments in quantum computing',
      options: {
        language: 'en',
        timeRange: 'year'
      }
    });
    
    console.log('Research results:', response.data);
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}

// Batch research
async function conductBatchResearch() {
  try {
    const response = await axios.post('http://localhost:3000/api/research/batch', {
      queries: [
        { query: 'AI trends 2024' },
        { query: 'blockchain technology' }
      ]
    });
    
    console.log('Batch results:', response.data);
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}
```

### Python Example

```python
import requests

# Single research query
def conduct_research():
    url = "http://localhost:3000/api/research"
    data = {
        "query": "latest developments in quantum computing",
        "options": {
            "language": "en",
            "timeRange": "year"
        }
    }
    
    try:
        response = requests.post(url, json=data)
        response.raise_for_status()
        print("Research results:", response.json())
    except requests.exceptions.RequestException as e:
        print("Error:", e.response.json() if e.response else str(e))

# Batch research
def conduct_batch_research():
    url = "http://localhost:3000/api/research/batch"
    data = {
        "queries": [
            {"query": "AI trends 2024"},
            {"query": "blockchain technology"}
        ]
    }
    
    try:
        response = requests.post(url, json=data)
        response.raise_for_status()
        print("Batch results:", response.json())
    except requests.exceptions.RequestException as e:
        print("Error:", e.response.json() if e.response else str(e))
```

## API Client Library

For easier integration, you can create a client library:

```javascript
class VibeResearchAPI {
  constructor(baseUrl = 'http://localhost:3000') {
    this.baseUrl = baseUrl;
  }

  async research(query, options = {}) {
    const response = await fetch(`${this.baseUrl}/api/research`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, options })
    });
    
    return response.json();
  }

  async batchResearch(queries, options = {}) {
    const response = await fetch(`${this.baseUrl}/api/research/batch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ queries, options })
    });
    
    return response.json();
  }

  async search(query, options = {}) {
    const response = await fetch(`${this.baseUrl}/api/search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, options })
    });
    
    return response.json();
  }

  async getContext() {
    const response = await fetch(`${this.baseUrl}/api/context`);
    return response.json();
  }

  async clearContext() {
    const response = await fetch(`${this.baseUrl}/api/context`, {
      method: 'DELETE'
    });
    return response.json();
  }

  async getConfig() {
    const response = await fetch(`${this.baseUrl}/api/config`);
    return response.json();
  }

  async updateConfig(config) {
    const response = await fetch(`${this.baseUrl}/api/config`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config)
    });
    
    return response.json();
  }
}

// Usage
const api = new VibeResearchAPI();
const results = await api.research('AI trends 2024');
```

## Testing the API

### Start the Server

```bash
# Development mode
npm run api:dev

# Production mode
npm run build && npm run api:start
```

### Test with curl

```bash
# Health check
curl http://localhost:3000/health

# Research endpoint
curl -X POST http://localhost:3000/api/research \
  -H "Content-Type: application/json" \
  -d '{"query": "test query"}'

# Context management
curl http://localhost:3000/api/context

# Configuration
curl http://localhost:3000/api/config
```

## Deployment

### Docker Deployment

Create a `Dockerfile`:

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY dist/ ./dist/
COPY src/server.ts ./src/

EXPOSE 3000

CMD ["npm", "run", "api:start"]
```

### Environment Configuration

Create a `.env` file:

```bash
PORT=3000
SEARXNG_ENDPOINT=http://searxng:8080
MAX_SEARCH_RESULTS=20
MAX_SCRAPING_DEPTH=5
CONTEXT_WINDOW_TOKENS=10000
CORS_ORIGIN=https://yourdomain.com
```

### Production Considerations

1. **Security**: Implement authentication and rate limiting
2. **Monitoring**: Add logging and monitoring
3. **Scaling**: Consider load balancing for high traffic
4. **CORS**: Configure CORS appropriately for your domain
5. **HTTPS**: Use HTTPS in production environments

## Troubleshooting

### Common Issues

1. **CORS Errors**: Check CORS configuration
2. **SearXNG Connection**: Verify SearXNG is running and accessible
3. **Port Already in Use**: Change the PORT environment variable
4. **Memory Issues**: Adjust context window size and scraping depth

### Debug Mode

Enable debug logging:

```bash
DEBUG=vibe-research:* npm run api:dev
```

## Support

For issues and feature requests, please visit the [GitHub repository](https://github.com/kWeglinski/vibe-research).

