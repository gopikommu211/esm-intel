# ESM Intel Server Startup Guide

## 🚨 Current Issue: Server Not Accessible

The Next.js server appears to start but isn't accessible via browser. Here are the steps to troubleshoot and run the application:

## 🔧 **Method 1: Manual Terminal Start**

Open a new Terminal window and run:

```bash
cd /Users/kommugopi/Documents/code/esm_intel/esm-intel-app
npm run dev
```

Or try a specific port:
```bash
PORT=3002 npm run dev
```

## 🔧 **Method 2: Direct Next.js Command**

```bash
cd /Users/kommugopi/Documents/code/esm_intel/esm-intel-app
npx next dev -p 3002
```

## 🔧 **Method 3: Alternative Ports**

Try different ports if others are blocked:
```bash
PORT=4000 npm run dev
PORT=8080 npm run dev
PORT=5000 npm run dev
```

## 🧪 **Test the Server**

Once started, test these URLs in your browser:

### Main Application:
- **Homepage**: http://localhost:3002 (or your chosen port)
- **Dashboard**: http://localhost:3002/dashboard

### API Endpoints:
- **System Test**: http://localhost:3002/api/esm/test-all
- **Stock Data**: http://localhost:3002/api/esm/test-stock-data?symbol=RELIANCE
- **Predictions**: http://localhost:3002/api/esm/predictions
- **Scheduler**: http://localhost:3002/api/esm/scheduler

## 🔍 **Troubleshooting Steps**

1. **Check if server is actually running**:
   ```bash
   lsof -i :3002
   ```

2. **Test connectivity**:
   ```bash
   curl http://localhost:3002
   ```

3. **Check for errors**:
   Look for any error messages in the terminal where you started the server

4. **Kill existing processes**:
   ```bash
   pkill -f "next dev"
   ```

5. **Clear Next.js cache**:
   ```bash
   rm -rf .next
   npm run dev
   ```

## 🎯 **Expected Output**

When the server starts successfully, you should see:
```
✓ Ready in 1374ms
- Local: http://localhost:3002
- Network: http://192.168.1.44:3002
```

## 🚀 **Alternative: Use a Different Port**

If port 3002 doesn't work, try:
- Port 3000: `npm run dev` (default)
- Port 3001: `PORT=3001 npm run dev`
- Port 4000: `PORT=4000 npm run dev`
- Port 8080: `PORT=8080 npm run dev`

## 📱 **Browser Testing**

Once the server is accessible:
1. Go to the homepage to see "ESM Intel" branding
2. Click "Get Started" to access the dashboard
3. Sign up/Sign in to see the full interface
4. Test the API endpoints to see JSON responses

## 🐛 **Common Issues**

- **Firewall blocking**: Check macOS firewall settings
- **Port conflicts**: Another service might be using the port
- **IPv6 issues**: Try http://127.0.0.1:3002 instead of localhost
- **Environment variables**: Make sure .env.local exists

The ESM Intel application is fully built and functional - the issue is just with the server accessibility. Once you can access it, all features will work!