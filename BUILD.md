# Build & Deployment Guide

> **Last Updated**: February 5, 2026  
> **Project**: Chain Integration Assessment Tool

## Prerequisites

- **Node.js**: >= 18.0.0
- **npm**: >= 9.0.0
- **Git**: Latest version

## Local Development Setup

### 1. Clone Repository

```bash
git clone <repository-url>
cd Ledger-integration-assessment-main
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Configuration

Create a `.env.local` file in the root directory:

```bash
# Required: AI Provider
OPENAI_API_KEY=sk-...        # Get from https://platform.openai.com/api-keys

# Required: JIRA Integration (for real-time data)
JIRA_URL=https://ledgerhq.atlassian.net
JIRA_EMAIL=your.email@ledger.fr
JIRA_API_TOKEN=ATATT3xFfGF0...  # Get from https://id.atlassian.com/manage-profile/security/api-tokens

# Optional: Fallback AI Provider
GEMINI_API_KEY=...           # Get from https://makersuite.google.com/app/apikey
AI_PROVIDER=openai           # Default: openai
AI_FALLBACK_PROVIDER=gemini  # Fallback if primary fails

# Optional: GitHub (for increased rate limits)
GITHUB_TOKEN=ghp_...         # Get from https://github.com/settings/tokens

# Future: Data APIs (not yet implemented)
# TAVILY_API_KEY=...         # For real web search
# COINGECKO_API_KEY=...      # For live prices
```

### 4. Run Development Server

```bash
npm run dev
```

Visit http://localhost:3000

### 5. Verify Setup

1. **Test Assessment API**:
   ```bash
   curl -X POST http://localhost:3000/api/sales-assess \
     -H "Content-Type: application/json" \
     -d '{"chainName": "Monad"}'
   ```

2. **Test JIRA Integration** (if configured):
   ```bash
   curl http://localhost:3000/api/jira/tech-assessments?project=LIVE
   ```

## Build for Production

### 1. Build Application

```bash
npm run build
```

### 2. Start Production Server

```bash
npm start
```

### 3. Verify Build

- Check for build errors
- Test all API endpoints
- Verify environment variables are set

## Environment Variables Reference

### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `OPENAI_API_KEY` | OpenAI API key for AI assessments | `sk-...` |

### JIRA Integration (Required for Real-time Data)

| Variable | Description | Example |
|----------|-------------|---------|
| `JIRA_URL` | JIRA instance URL | `https://ledgerhq.atlassian.net` |
| `JIRA_EMAIL` | Atlassian account email | `user@ledger.fr` |
| `JIRA_API_TOKEN` | Atlassian API token | `ATATT3xFfGF0...` |

**How to get JIRA API Token**:
1. Go to https://id.atlassian.com/manage-profile/security/api-tokens
2. Click "Create API token"
3. Copy the token and add to `.env.local`

### Optional Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `GEMINI_API_KEY` | Google Gemini API key (fallback) | - |
| `AI_PROVIDER` | Primary AI provider | `openai` |
| `AI_FALLBACK_PROVIDER` | Fallback AI provider | `gemini` |
| `GITHUB_TOKEN` | GitHub token for increased rate limits | - |
| `SERPER_API_KEY` | Serper.dev API key for real web search in combined assess | - |

**Web search:** Real-time chain info uses Serper (Google Search API) when `SERPER_API_KEY` is set; otherwise mock data is used. You can use OpenAI and Gemini for AI; web search is a separate optional key (Serper).

## Deployment

### Vercel (Recommended)

1. **Connect Repository**:
   - Go to https://vercel.com
   - Import your Git repository

2. **Configure Environment Variables**:
   - Add all required variables in Vercel dashboard
   - Set `JIRA_API_TOKEN` and `OPENAI_API_KEY` as secrets

3. **Deploy**:
   - Push to main branch triggers automatic deployment
   - Or manually deploy from Vercel dashboard

### Docker (Alternative)

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t chain-assessment .
docker run -p 3000:3000 --env-file .env.local chain-assessment
```

## Troubleshooting

### JIRA API Errors

**Error**: `JIRA not configured`
- **Solution**: Ensure `JIRA_URL`, `JIRA_EMAIL`, and `JIRA_API_TOKEN` are set

**Error**: `401 Unauthorized`
- **Solution**: Verify API token is correct and not expired
- **Solution**: Check email matches Atlassian account

**Error**: `403 Forbidden`
- **Solution**: Verify user has access to JIRA project
- **Solution**: Check API token permissions

### OpenAI API Errors

**Error**: `Invalid API key`
- **Solution**: Verify `OPENAI_API_KEY` is correct
- **Solution**: Check API key hasn't expired

**Error**: `Rate limit exceeded`
- **Solution**: Wait and retry
- **Solution**: Consider using fallback provider (`GEMINI_API_KEY`)

### Build Errors

**Error**: `Module not found`
- **Solution**: Run `npm install` again
- **Solution**: Delete `node_modules` and `.next`, then reinstall

**Error**: `TypeScript errors`
- **Solution**: Run `npm run lint` to see details
- **Solution**: Check `tsconfig.json` configuration

## Development Scripts

```bash
# Development
npm run dev          # Start dev server (port 3000)

# Production
npm run build        # Build for production
npm start            # Start production server

# Code Quality
npm run lint         # Run ESLint

# Data refresh (requires JIRA_* in .env.local)
npm run sync:jira    # Fetch Jira tech-assessment issues and print report; see docs/DATA_SOURCES_AND_REFRESH.md

# Testing (if configured)
npm test             # Run tests
npm run test:watch   # Watch mode
```

## Project Structure

```
.
├── app/
│   ├── api/              # API routes
│   │   ├── assess/       # Assessment endpoints
│   │   ├── jira/         # JIRA integration endpoints ⭐
│   │   └── ...
│   ├── components/      # React components
│   ├── lib/              # Utilities and services
│   │   ├── jira-client.ts    # JIRA API client ⭐
│   │   ├── ai-provider.ts    # AI model integration
│   │   └── ...
│   └── ...
├── docs/                 # Documentation
├── scripts/              # Utility scripts
├── .env.example         # Environment template
├── package.json         # Dependencies
└── tsconfig.json        # TypeScript config
```

## Security Notes

1. **Never commit `.env.local`** - Already in `.gitignore`
2. **Rotate API tokens regularly** - Especially JIRA tokens
3. **Use environment-specific configs** - Different tokens for dev/prod
4. **Monitor API usage** - Set up alerts for OpenAI/JIRA rate limits

## Performance Optimization

### Production Build

- Enable Next.js production optimizations
- Use CDN for static assets
- Enable caching for API responses

### API Rate Limits

- **OpenAI**: ~60 requests/minute (tier dependent)
- **JIRA**: ~100 requests/minute (Atlassian Cloud)
- **GitHub**: 60 requests/hour (unauthenticated), 5000/hour (authenticated)

Consider implementing:
- Request queuing for high-volume endpoints
- Response caching for frequently accessed data
- Rate limit monitoring and alerts

## Monitoring & Logging

### Recommended Setup

1. **Error Tracking**: Sentry or similar
2. **Analytics**: Vercel Analytics or Google Analytics
3. **Logging**: Console logs + structured logging service
4. **Uptime Monitoring**: UptimeRobot or Pingdom

### Key Metrics to Monitor

- API response times
- Error rates
- JIRA API call success rate
- OpenAI API usage/costs
- User assessment requests

## Support & Resources

- **Internal Docs**: See `INTERNAL.md`
- **API Reference**: See `README.md`
- **Latest Updates**: See `docs/LATEST_DATA_SYNC.md`
- **Issues**: Create GitHub issue or contact team

---

**Last Updated**: February 5, 2026  
**Maintained by**: Ledger Development Team
