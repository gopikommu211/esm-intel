import { NextRequest, NextResponse } from 'next/server';
import { stockDataProvider } from '@/lib/esm/stock-data';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get('symbol') || 'RELIANCE';
    const days = parseInt(searchParams.get('days') || '30');
    
    console.log(`Testing stock data provider for ${symbol}...`);
    
    // Get historical data
    const historicalData = await stockDataProvider.getHistoricalData(symbol, days);
    
    // Get current market data
    const currentData = await stockDataProvider.getCurrentMarketData(symbol);
    
    // Check ESM criteria
    const esmCriteria = await stockDataProvider.checkESMCriteria(symbol);
    
    return NextResponse.json({
      success: true,
      data: {
        symbol,
        historicalDataPoints: historicalData.length,
        dateRange: historicalData.length > 0 ? {
          from: historicalData[0].date,
          to: historicalData[historicalData.length - 1].date,
        } : null,
        sampleData: historicalData.slice(-5), // Last 5 days
        currentMarketData: currentData,
        esmCriteria,
        volatilityAnalysis: {
          meets3MonthCriteria: esmCriteria.meets3MonthCriteria,
          meets6MonthCriteria: esmCriteria.meets6MonthCriteria,
          meets12MonthCriteria: esmCriteria.meets12MonthCriteria,
          riskLevel: esmCriteria.meets12MonthCriteria ? 'HIGH' : 
                    esmCriteria.meets6MonthCriteria ? 'MEDIUM' : 'LOW',
        },
      },
    });
  } catch (error) {
    console.error('Error testing stock data provider:', error);
    
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { symbols = ['RELIANCE', 'TCS', 'INFY'] } = await request.json();
    
    console.log(`Testing multiple symbols: ${symbols.join(', ')}`);
    
    const results = [];
    
    for (const symbol of symbols) {
      try {
        const currentData = await stockDataProvider.getCurrentMarketData(symbol);
        const esmCriteria = await stockDataProvider.checkESMCriteria(symbol);
        
        results.push({
          symbol,
          success: true,
          currentPrice: currentData?.currentPrice,
          changePercent: currentData?.changePercent,
          volume: currentData?.volume,
          marketCap: currentData?.marketCap,
          esmCriteria: {
            volatility3m: esmCriteria.volatility3m,
            volatility6m: esmCriteria.volatility6m,
            volatility12m: esmCriteria.volatility12m,
            esmRisk: esmCriteria.meets12MonthCriteria ? 'HIGH' : 
                     esmCriteria.meets6MonthCriteria ? 'MEDIUM' : 'LOW',
          },
        });
      } catch (error) {
        results.push({
          symbol,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }
    
    return NextResponse.json({
      success: true,
      data: {
        symbolsProcessed: symbols.length,
        successfulFetches: results.filter(r => r.success).length,
        results,
      },
    });
  } catch (error) {
    console.error('Error in batch stock data test:', error);
    
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}