import { NextRequest, NextResponse } from 'next/server';
import { circularScraper } from '@/lib/esm/circular-scraper';

export async function GET(request: NextRequest) {
  try {
    console.log('Testing ESM circular scraper...');
    
    const result = await circularScraper.testScraper();
    
    return NextResponse.json({
      success: true,
      data: {
        circularsFound: result.circulars.length,
        totalStocksExtracted: result.totalStocks,
        circulars: result.circulars.map(c => ({
          circularNumber: c.circularNumber,
          subject: c.subject,
          department: c.department,
          date: c.date.toISOString(),
          fileUrl: c.fileUrl,
        })),
      },
    });
  } catch (error) {
    console.error('Error testing scraper:', error);
    
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { daysBack = 7 } = await request.json();
    
    console.log(`Fetching ESM circulars for last ${daysBack} days...`);
    
    const circulars = await circularScraper.fetchESMCirculars(daysBack);
    let totalStocks = 0;
    const results = [];
    
    for (const circular of circulars) {
      const stocks = await circularScraper.extractESMStocks(circular);
      totalStocks += stocks.length;
      
      results.push({
        circular: {
          circularNumber: circular.circularNumber,
          subject: circular.subject,
          department: circular.department,
          date: circular.date.toISOString(),
        },
        stocksExtracted: stocks.length,
        stocks: stocks,
      });
    }
    
    return NextResponse.json({
      success: true,
      data: {
        circularsProcessed: circulars.length,
        totalStocksExtracted: totalStocks,
        results,
      },
    });
  } catch (error) {
    console.error('Error processing circulars:', error);
    
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}