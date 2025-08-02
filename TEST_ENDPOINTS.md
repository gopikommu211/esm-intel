# ESM Intel - Testing Endpoints (Port 3001)

## 🧪 Quick API Tests

### Browser Testing (Copy & Paste these URLs):

```
http://localhost:3001/api/esm/test-all
http://localhost:3001/api/esm/test-scraper
http://localhost:3001/api/esm/test-stock-data?symbol=RELIANCE
http://localhost:3001/api/esm/predictions?symbol=TCS
http://localhost:3001/api/esm/scheduler
```

### cURL Commands:

```bash
# Test all systems
curl http://localhost:3001/api/esm/test-all

# Test NSE circular scraper
curl http://localhost:3001/api/esm/test-scraper

# Test stock data for specific symbol
curl http://localhost:3001/api/esm/test-stock-data?symbol=RELIANCE

# Test predictions for specific stock
curl http://localhost:3001/api/esm/predictions?symbol=TCS

# Get scheduler status
curl http://localhost:3001/api/esm/scheduler

# Run a task manually
curl "http://localhost:3001/api/esm/scheduler?action=run-now&task=health-check"
```

### POST Requests:

```bash
# Test multiple stocks
curl -X POST http://localhost:3001/api/esm/test-stock-data \
  -H "Content-Type: application/json" \
  -d '{"symbols": ["RELIANCE", "TCS", "INFY"]}'

# Generate batch predictions
curl -X POST http://localhost:3001/api/esm/predictions \
  -H "Content-Type: application/json" \
  -d '{"symbols": ["RELIANCE", "TCS"], "analysisType": "full"}'

# Fetch circulars for last 3 days
curl -X POST http://localhost:3001/api/esm/test-scraper \
  -H "Content-Type: application/json" \
  -d '{"daysBack": 3}'
```

## 🎯 Main Application URLs:

- **Homepage**: http://localhost:3001
- **Dashboard**: http://localhost:3001/dashboard
- **Sign In**: http://localhost:3001/sign-in
- **Sign Up**: http://localhost:3001/sign-up
- **Pricing**: http://localhost:3001/pricing

## 🔧 Alternative Port Methods:

### Method 1: Environment Variable
```bash
PORT=3001 npm run dev
```

### Method 2: Package.json Script
Add to package.json scripts:
```json
"dev:3001": "next dev --turbopack -p 3001"
```

### Method 3: Next.js Config
Create/modify next.config.ts:
```javascript
export default {
  // ... other config
  async redirects() {
    return []
  },
  serverRuntimeConfig: {
    port: 3001
  }
}
```

## 🧪 Quick Testing Sequence:

1. **Open Browser**: Go to http://localhost:3001
2. **Test API**: Visit http://localhost:3001/api/esm/test-all
3. **Sign Up**: Create account at http://localhost:3001/sign-up
4. **Dashboard**: Access http://localhost:3001/dashboard
5. **API Tests**: Try the cURL commands above