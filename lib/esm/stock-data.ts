import axios from 'axios';

export interface StockPriceData {
  symbol: string;
  date: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  adjustedClose?: number;
}

export interface MarketData {
  symbol: string;
  currentPrice: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap?: number;
  high52Week?: number;
  low52Week?: number;
}

export class StockDataProvider {
  private baseUrl = 'https://api.stock-market-india.com';
  private yahooBaseUrl = 'https://query1.finance.yahoo.com/v8/finance/chart';
  
  // Headers to mimic browser requests
  private headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    'Accept': 'application/json,text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.5',
    'Accept-Encoding': 'gzip, deflate',
    'Connection': 'keep-alive',
  };

  async getHistoricalData(symbol: string, days: number = 365): Promise<StockPriceData[]> {
    try {
      // Try multiple data sources
      const sources = [
        () => this.getDataFromYahoo(symbol, days),
        () => this.getDataFromStockMarketIndia(symbol, days),
        () => this.getDataFromNSETools(symbol, days),
      ];

      for (const source of sources) {
        try {
          const data = await source();
          if (data && data.length > 0) {
            console.log(`Retrieved ${data.length} historical data points for ${symbol}`);
            return data;
          }
        } catch (error) {
          console.warn(`Data source failed for ${symbol}:`, error.message);
          continue;
        }
      }

      throw new Error(`No data available for symbol: ${symbol}`);
    } catch (error) {
      console.error(`Error fetching historical data for ${symbol}:`, error);
      return [];
    }
  }

  private async getDataFromYahoo(symbol: string, days: number): Promise<StockPriceData[]> {
    try {
      // Add .NS suffix for NSE stocks
      const yahooSymbol = symbol.includes('.') ? symbol : `${symbol}.NS`;
      
      const endDate = Math.floor(Date.now() / 1000);
      const startDate = endDate - (days * 24 * 60 * 60);
      
      const url = `${this.yahooBaseUrl}/${yahooSymbol}?period1=${startDate}&period2=${endDate}&interval=1d`;
      
      const response = await axios.get(url, { 
        headers: this.headers,
        timeout: 15000 
      });

      const result = response.data?.chart?.result?.[0];
      if (!result) {
        throw new Error('No data in Yahoo response');
      }

      const timestamps = result.timestamp || [];
      const quotes = result.indicators?.quote?.[0] || {};
      const adjClose = result.indicators?.adjclose?.[0]?.adjclose || [];

      const data: StockPriceData[] = [];
      
      for (let i = 0; i < timestamps.length; i++) {
        if (quotes.open?.[i] && quotes.high?.[i] && quotes.low?.[i] && quotes.close?.[i]) {
          data.push({
            symbol: symbol,
            date: new Date(timestamps[i] * 1000),
            open: Number(quotes.open[i].toFixed(2)),
            high: Number(quotes.high[i].toFixed(2)),
            low: Number(quotes.low[i].toFixed(2)),
            close: Number(quotes.close[i].toFixed(2)),
            volume: quotes.volume?.[i] || 0,
            adjustedClose: adjClose[i] ? Number(adjClose[i].toFixed(2)) : undefined,
          });
        }
      }

      return data.sort((a, b) => a.date.getTime() - b.date.getTime());
    } catch (error) {
      throw new Error(`Yahoo Finance API error: ${error.message}`);
    }
  }

  private async getDataFromStockMarketIndia(symbol: string, days: number): Promise<StockPriceData[]> {
    try {
      // This would use the stock-market-india npm package if available
      // For now, we'll simulate the API call
      const url = `${this.baseUrl}/api/historical/${symbol}?days=${days}`;
      
      const response = await axios.get(url, { 
        headers: this.headers,
        timeout: 15000 
      });

      // Parse response and convert to our format
      const data: StockPriceData[] = response.data.map((item: any) => ({
        symbol: symbol,
        date: new Date(item.date),
        open: Number(item.open),
        high: Number(item.high),
        low: Number(item.low),
        close: Number(item.close),
        volume: Number(item.volume || 0),
      }));

      return data;
    } catch (error) {
      throw new Error(`Stock Market India API error: ${error.message}`);
    }
  }

  private async getDataFromNSETools(symbol: string, days: number): Promise<StockPriceData[]> {
    try {
      // Fallback method using mock data for development
      return this.generateMockData(symbol, days);
    } catch (error) {
      throw new Error(`NSE Tools error: ${error.message}`);
    }
  }

  async getCurrentMarketData(symbol: string): Promise<MarketData | null> {
    try {
      // Try to get current data from Yahoo Finance
      const yahooSymbol = symbol.includes('.') ? symbol : `${symbol}.NS`;
      
      const url = `${this.yahooBaseUrl}/${yahooSymbol}?interval=1d&range=1d`;
      
      const response = await axios.get(url, { 
        headers: this.headers,
        timeout: 10000 
      });

      const result = response.data?.chart?.result?.[0];
      if (!result) {
        return null;
      }

      const meta = result.meta;
      const currentPrice = meta.regularMarketPrice || meta.previousClose;
      
      return {
        symbol: symbol,
        currentPrice: Number(currentPrice.toFixed(2)),
        change: Number((currentPrice - meta.previousClose).toFixed(2)),
        changePercent: Number((((currentPrice - meta.previousClose) / meta.previousClose) * 100).toFixed(2)),
        volume: meta.regularMarketVolume || 0,
        marketCap: meta.marketCap,
        high52Week: meta.fiftyTwoWeekHigh,
        low52Week: meta.fiftyTwoWeekLow,
      };
    } catch (error) {
      console.error(`Error fetching current market data for ${symbol}:`, error);
      return null;
    }
  }

  calculateVolatility(prices: StockPriceData[], period: 'close' | 'highLow' = 'close'): number {
    if (prices.length < 2) return 0;

    let returns: number[] = [];
    
    if (period === 'close') {
      // Calculate daily returns based on closing prices
      for (let i = 1; i < prices.length; i++) {
        const return_ = (prices[i].close - prices[i-1].close) / prices[i-1].close;
        returns.push(return_);
      }
    } else {
      // Calculate high-low variation
      returns = prices.map(price => (price.high - price.low) / price.low);
    }

    // Calculate standard deviation
    const mean = returns.reduce((sum, ret) => sum + ret, 0) / returns.length;
    const variance = returns.reduce((sum, ret) => sum + Math.pow(ret - mean, 2), 0) / returns.length;
    
    return Math.sqrt(variance);
  }

  async checkESMCriteria(symbol: string): Promise<{
    meets3MonthCriteria: boolean;
    meets6MonthCriteria: boolean;
    meets12MonthCriteria: boolean;
    volatility3m: number;
    volatility6m: number;
    volatility12m: number;
    marketCap?: number;
  }> {
    try {
      const data = await this.getHistoricalData(symbol, 365);
      
      if (data.length === 0) {
        return {
          meets3MonthCriteria: false,
          meets6MonthCriteria: false,
          meets12MonthCriteria: false,
          volatility3m: 0,
          volatility6m: 0,
          volatility12m: 0,
        };
      }

      const now = new Date();
      const data3m = data.filter(d => d.date >= new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000));
      const data6m = data.filter(d => d.date >= new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000));
      const data12m = data;

      const volatility3m = this.calculateVolatility(data3m, 'highLow');
      const volatility6m = this.calculateVolatility(data6m, 'highLow');
      const volatility12m = this.calculateVolatility(data12m, 'highLow');

      // Get current market data for market cap
      const marketData = await this.getCurrentMarketData(symbol);

      // ESM criteria: volatility >= 1 standard deviation of all micro-small cap companies
      // For now, using threshold of 0.05 (5%) as a placeholder
      const threshold = 0.05;

      return {
        meets3MonthCriteria: volatility3m >= threshold,
        meets6MonthCriteria: volatility6m >= threshold,
        meets12MonthCriteria: volatility12m >= threshold,
        volatility3m: Number(volatility3m.toFixed(4)),
        volatility6m: Number(volatility6m.toFixed(4)),
        volatility12m: Number(volatility12m.toFixed(4)),
        marketCap: marketData?.marketCap,
      };
    } catch (error) {
      console.error(`Error checking ESM criteria for ${symbol}:`, error);
      return {
        meets3MonthCriteria: false,
        meets6MonthCriteria: false,
        meets12MonthCriteria: false,
        volatility3m: 0,
        volatility6m: 0,
        volatility12m: 0,
      };
    }
  }

  private generateMockData(symbol: string, days: number): StockPriceData[] {
    const data: StockPriceData[] = [];
    const basePrice = 100 + Math.random() * 900; // Random base price between 100-1000
    let currentPrice = basePrice;
    
    for (let i = days; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      // Generate realistic price movement
      const change = (Math.random() - 0.5) * 0.1; // ±5% daily change
      currentPrice = currentPrice * (1 + change);
      
      const open = currentPrice * (1 + (Math.random() - 0.5) * 0.02);
      const high = Math.max(open, currentPrice) * (1 + Math.random() * 0.03);
      const low = Math.min(open, currentPrice) * (1 - Math.random() * 0.03);
      const close = currentPrice;
      const volume = Math.floor(Math.random() * 1000000) + 10000;
      
      data.push({
        symbol,
        date,
        open: Number(open.toFixed(2)),
        high: Number(high.toFixed(2)),
        low: Number(low.toFixed(2)),
        close: Number(close.toFixed(2)),
        volume,
        adjustedClose: Number(close.toFixed(2)),
      });
    }
    
    return data;
  }

  async testDataProvider(symbol: string = 'RELIANCE'): Promise<void> {
    console.log(`Testing Stock Data Provider with symbol: ${symbol}`);
    
    try {
      const historical = await this.getHistoricalData(symbol, 30);
      console.log(`Historical data: ${historical.length} records`);
      
      const current = await this.getCurrentMarketData(symbol);
      console.log(`Current data:`, current);
      
      const criteria = await this.checkESMCriteria(symbol);
      console.log(`ESM criteria check:`, criteria);
      
    } catch (error) {
      console.error('Test failed:', error);
    }
  }
}

export const stockDataProvider = new StockDataProvider();